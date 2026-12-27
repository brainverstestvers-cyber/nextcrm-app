import type {Pool} from "pg";
import {createStore} from "../store";
import {SQL} from "../sql";

function fixture(){
  const calls:{text:string;params:unknown[]}[]=[];
  const client={
    query:async(text:string,params:unknown[]=[])=>{
      calls.push({text,params});
      if(text.includes("FAIL"))throw new Error("simulated error");
      return {rowCount:1,rows:[{id:"test"}]};
    },release:jest.fn()
  };
  return {calls,client,db:createStore({...client,connect:async()=>client} as unknown as Pool)};
}
it("binds search values and nested campaign predicates",async()=>{
  const {calls,db}=fixture();
  const search="O'Reilly";
  await db.crm_TargetLists.findMany({where:{name:{contains:search,mode:"insensitive"}},select:{id:true,_count:{select:{targets:{where:{target:{deletedAt:null}}}}}}});
  expect(calls[0].text).not.toContain(search);
  expect(calls[0].params).toEqual(["%"+search+"%"]);
  expect(calls[0].text).toContain("EXISTS");
});
it("rolls back all batch changes and releases the pool client",async()=>{
  const {calls,client,db}=fixture();
  const first=db.users.update({where:{id:"abc"},data:{name:"Changed"}});
  expect(calls).toHaveLength(0);
  await expect(db.$transaction([first,db.$executeRaw`FAIL`])).rejects.toThrow("simulated");
  expect(calls.map(q=>q.text.split(" ")[0])).toEqual(["BEGIN","UPDATE","FAIL","ROLLBACK"]);
  expect(client.release).toHaveBeenCalledTimes(1);
});
it("preserves bound values across composed reports",async()=>{
  const {calls,db}=fixture();
  const fragment=SQL.sql`x=${123} and y=${"xyz"}`;
  await db.$queryRaw`select ${7} where ${fragment} and z=${"end"}`;
  expect(calls[0]).toEqual({text:"select $1 where x=$2 and y=$3 and z=$4",params:[7,123,"xyz","end"]});
});
it("rejects unknown identifiers and missing record keys",async()=>{
  const {db,calls}=fixture();
  await expect(db.users.findMany({where:{"id;SELECT":true}})).rejects.toThrow("Unknown CRM field");
  await expect(db.users.delete({where:{id:undefined}})).rejects.toThrow();
  expect(calls).toHaveLength(0);
});

it("uses PostgreSQL insert alias syntax",async()=>{
 const {db,calls}=fixture();
 await db.crm_Accounts.create({data:{v:0,name:"Fixture"}});
 expect(calls[0].text).toContain('INSERT INTO public."crm_Accounts" AS t (');
});
