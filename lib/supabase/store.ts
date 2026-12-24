import type { Pool, PoolClient } from "pg";
import { randomUUID } from "node:crypto";
import type { Rows, Relations } from "./models";
import { SQL } from "./sql";
import { Query, type Args, entries, get, hydrate, list, quote, tables } from "./query";

type Model=keyof Rows;
type Nested<R,V> = R extends [infer N extends Model,infer Many,infer Nullable]
 ? Many extends true ? Result<N,V>[] : Result<N,V> | (Nullable extends true?null:never) : never;
type Projection<M extends Model,S> = {
  -readonly [K in keyof S as S[K] extends false|undefined ? never:K]:
    K extends keyof Rows[M]?Rows[M][K]:K extends keyof Relations[M]?Nested<Relations[M][K],S[K]>:
    K extends "_count"?S[K] extends {select:infer C}?Record<keyof C,number>:Record<string,number>:never
};
type Result<M extends Model,A> = A extends {select:infer S}? Projection<M,S> :
  A extends {include:infer I}? Rows[M]&Projection<M,I>:Rows[M];
type Aggregate<M extends Model,A> = Rows[M] & {
  [K in "_sum"|"_max"|"_min"|"_avg"]: { [P in keyof Rows[M]]: Rows[M][P] | null }
};
type Method<M extends Model,T> = <const A extends Args>(args:A)=>Promise<T>;
type Delegate<M extends Model>={
  findMany<const A extends Args={}>(args?:A):Promise<Result<M,A>[]>;
  findFirst<const A extends Args={}>(args?:A):Promise<Result<M,A>|null>;
  findUnique<const A extends Args>(args:A):Promise<Result<M,A>|null>;
  findUniqueOrThrow<const A extends Args>(args:A):Promise<Result<M,A>>;
  findFirstOrThrow<const A extends Args>(args?:A):Promise<Result<M,A>>;
  count(args?:Args):Promise<number>;
  groupBy<const A extends Args>(args:A):Promise<Aggregate<M,A>[]>;
  aggregate<const A extends Args>(args:A):Promise<Aggregate<M,A>>;
} & { [K in "create"|"delete"|"update"|"upsert"]:<const A extends Args>(args:A)=>Promise<Result<M,A>> }
 & { [K in "createMany"|"updateMany"|"deleteMany"]: Method<M,{count:number}> }
 & { [K in "createManyAndReturn"|"updateManyAndReturn"]:<const A extends Args>(args:A)=>Promise<Result<M,A>[]> };

type Options={timeout?:number;maxWait?:number;isolationLevel?:string};
type Raw=<T=unknown>(input:TemplateStringsArray|SQL.Sql,...values:unknown[])=>Promise<T>;
export type Store={ [M in Model as Uncapitalize<M>]: Delegate<M> } & {
  $transaction<T>(fn:(tx:Store)=>Promise<T>,opts?:Options):Promise<T>;
  $transaction<T extends readonly unknown[]>(queries:readonly [...T],opts?:Options):Promise<{[K in keyof T]:Awaited<T[K]>}>;
  $queryRaw:Raw;
  $executeRaw(input:TemplateStringsArray|SQL.Sql,...values:unknown[]):Promise<number>;
  $executeRawUnsafe(text:string,...values:unknown[]):Promise<number>;
  $connect():Promise<void>;
  $disconnect():Promise<void>;
};
type Hook=(p:{model:string;operation:string;args:Args;query:(args:Args)=>Promise<any>})=>Promise<any>;
type Connection=Pool|PoolClient;
const missing=()=>Object.assign(new Error("Record no longer exists"),{code:"P2025"});
async function execute(db:Connection,text:string,values:unknown[]){
  try {return await db.query(text,values)}
  catch(err:any){
    const code=({23505:"P2002",23503:"P2003",40001:"P2034","40P01":"P2034"} as Record<string,string>)[err.code];
    if(code)throw Object.assign(new Error("CRM write conflict"),{code,meta:{target:err.detail?.match(/\(([^)]+)\)=/)?.[1].split(", ")||[],constraint:err.constraint},cause:err});
    throw err;
  }
}
async function run(db:Connection,m:string,op:string,args:Args):Promise<any>{
  const q=new Query(), t=tables[m],from=q.source(m,"t");
  const query=(text:string)=>execute(db,text,q.values);
  if(["update","delete","upsert","findUnique","findUniqueOrThrow"].includes(op)&&!entries(args.where).length)throw Error("A record key is required");
  if(op.startsWith("find")){
    const many=op==="findMany";
    const result=await query(q.select(m,"t",many?args:{...args,take:1}));
    const rows=result.rows.map(row=>hydrate(m,row));
    if(!many&&!rows.length&&op.endsWith("OrThrow"))throw missing();
    return many?rows:rows[0]??null;
  }
  if(["count","aggregate","groupBy"].includes(op)){
    const group:string[]=args.by||[];
    const cols=group.map(k=>q.col(m,"t",k));
    const agg:string[]=[];
    if(op==="count")agg.push("count(*)::int AS total");
    for(const key of ["_sum","_max","_avg","_min","_count"]){
      for(const [k] of entries(args[key])){
        const col=k==="_all"?"*":q.col(m,"t",k);
        agg.push(key.slice(1)+"("+col+") AS "+quote(key+":"+k));
      }
    }
    const {rows}=await query("SELECT "+cols.concat(agg).join()+" FROM "+from+" WHERE "+q.where(m,"t",args.where)+(cols.length?" GROUP BY "+cols.join():""));
    if(op==="count")return rows[0].total;
    for(const row of rows)for(const [key,value] of entries(row)){
      if(!key.includes(":"))continue;
      const [fn,k]=key.split(":");
      (row[fn]??={})[k]=fn==="_count"?Number(value):hydrate(m,{[k]:value})[k];
      delete row[key];
    }
    return op==="groupBy"?rows:rows[0];
  }
  const insert=op.startsWith("create")||op==="upsert",deleting=op.startsWith("delete");
  const nested:[string,Args][]=[];
  function prepare(input:Args,creating:boolean){
    const data:Args={};
    for(const [k,v] of entries(input)){
      if(Object.hasOwn(t.links,k)){
        const [,local,remote,,forward]=t.links[k];
        if(forward&&(v.connect||v.disconnect))data[String(local)]=v.disconnect?null:v.connect[remote as string];
        else if(v.create||v.createMany)nested.push([k,v]);
        else throw Error("Unsupported related write "+k);
      }else {get(t.fields,k);data[k]=v}
    }
    for(const [k,[,,auto]] of Object.entries(t.fields)){
      if(data[k]===undefined&&auto==="now")data[k]=new Date();
      if(data[k]===undefined&&creating&&auto==="id")data[k]=randomUUID();
    }
    return data;
  }
  const name=(k:string)=>q.col(m,"",k);
  function assignments(input:Args){
    const data=prepare(input,false);
    const parts=entries(data).map(([k,v])=>{
      const kind=t.fields[k][1],c=q.col(m,"t",k);
      if(kind!=="Json"&&v&&typeof v==="object"){
        for(const [fn,sign] of Object.entries({increment:"+",decrement:"-",multiply:"*",divide:"/"}))
          if(Object.hasOwn(v,fn))return name(k)+"="+c+sign+q.bind(v[fn]);
        if(Object.hasOwn(v,"push"))return name(k)+"="+c+"||"+q.bind(list(v.push));
        if(Object.hasOwn(v,"set"))v=v.set;
      }
      return name(k)+"="+q.bind(v,kind);
    });
    return parts.join()||name(t.pk[0])+"="+q.col(m,"t",t.pk[0]);
  }
  let sql="";
  if(insert){
    const rows=list(op==="upsert"?args.create:args.data).map(row=>prepare(row,true));
    if(!rows.length)return op==="createMany"?{count:0}:[];
    const keys=Array.from(new Set(rows.flatMap(row=>Object.keys(row))));
    sql="INSERT INTO "+from+(keys.length?" ("+keys.map(name).join()+") VALUES "+rows.map(row=>"("+keys.map(k=>row[k]===undefined?"DEFAULT":q.bind(row[k],t.fields[k][1])).join()+")").join():" DEFAULT VALUES");
    if(op==="upsert"){
      const fields=entries(args.where).flatMap(([k])=>t.keys[k]||[k]);
      sql+=" ON CONFLICT ("+fields.map(name).join()+") DO UPDATE SET "+assignments(args.update);
    }else if(args.skipDuplicates)sql+=" ON CONFLICT DO NOTHING";
  }else{
    sql=(deleting?"DELETE FROM "+from:"UPDATE "+from+" SET "+assignments(args.data))+" WHERE "+q.where(m,"t",args.where);
  }
  if(op.endsWith("Many"))return {count:(await query(sql)).rowCount};
  const reread=!deleting&&(nested.length||args.include||Object.keys(args.select||{}).some(k=>t.links[k]||k==="_count"));
  const result=await query(sql+" RETURNING "+q.projection(m,"t",reread?{}:args));
  const rows=result.rows.map(r=>hydrate(m,r));
  if(op.endsWith("ManyAndReturn"))return rows;
  const row=rows[0];
  if(!row)throw missing();
  for(const [key,v] of nested){
    const [target,local,remote]=t.links[key];
    const data=list(v.createMany?.data??v.create).map(x=>({...x,[String(remote)]:row[String(local)]}));
    await run(db,String(target),"createMany",{...v.createMany,data});
  }
  return reread?run(db,m,"findUniqueOrThrow",{...args,where:Object.fromEntries(t.pk.map(k=>[k,row[k]]))}):row;
}

// Defer execution so batches can acquire one connection before their first statement.
const batch=Symbol("transaction");
function defer(db:Connection,fn:(client:Connection)=>Promise<any>) {
  let result:Promise<any>|undefined;
  const start=(client=db)=>result??=fn(client);
  return {
    [batch]:start,
    then:(ok:any,fail:any)=>start().then(ok,fail),
    catch:(fail:any)=>start().catch(fail),
    finally:(done:any)=>start().finally(done)
  };
}
export function createStore(pool:Pool,hook?:Hook,transform?:(value:any)=>any,connection?:PoolClient):Store {
  const db=connection||pool;
  async function transaction(fn:any,opts?:Options){
    if(connection)throw Error("Nested transaction");
    const client=await pool.connect();
    try{
      await client.query("BEGIN");
      if(opts?.isolationLevel)await client.query("SET TRANSACTION ISOLATION LEVEL "+get({Serializable:"SERIALIZABLE",RepeatableRead:"REPEATABLE READ",ReadCommitted:"READ COMMITTED"},opts.isolationLevel));
      if(opts?.timeout)await client.query("select set_config('statement_timeout',$1,true)",[String(opts.timeout)]);
      let result;
      if(Array.isArray(fn)){
        result=[];
        for(const job of fn)result.push(await job[batch](client));
      }else result=await fn(createStore(pool,hook,transform,client));
      // Serializable transactions can also conflict at commit. Use the same retry code as statements.
      await execute(client,"COMMIT",[]);
      return result;
    }catch(error){
      await client.query("ROLLBACK").catch(()=>{});
      throw error;
    }finally{client.release()}
  }
  const raw=(rows:boolean)=>(input:TemplateStringsArray|SQL.Sql,...args:unknown[])=>defer(db,async client=>{
    const sql="text" in input?input:SQL.sql(input,...args);
    const result=await execute(client,sql.text,sql.values);
    return rows?result.rows:result.rowCount;
  });
  const api:Args={
    $queryRaw:raw(true),$executeRaw:raw(false),
    $executeRawUnsafe:(text:string,...values:unknown[])=>defer(db,async client=>(await execute(client,text,values)).rowCount),
    $transaction:transaction,$connect:async()=>{await pool.query("SELECT 1")},$disconnect:()=>pool.end()
  };
  for(const model of Object.keys(tables)){
    const key=model[0].toLowerCase()+model.slice(1);
    api[key]={};
    for (const operation of ["findUnique","findUniqueOrThrow","findFirst","findFirstOrThrow","findMany","groupBy","aggregate","count","create","createMany","createManyAndReturn","update","updateMany","updateManyAndReturn","upsert","delete","deleteMany"]) {
      api[key][operation]=(args:Args={})=>defer(db,async client=>{
        const query=(input:Args)=>run(client,model,operation,input);
        const write=/^(create|update|delete|upsert)/.test(operation);
        if(client===pool&&write&&(args.include||entries(args.data).some(([k])=>tables[model].links[k])||Object.keys(args.select||{}).some(k=>tables[model].links[k]||k==="_count"))){
          return transaction((tx:Args)=>tx[key][operation](args));
        }
        const row=hook&&write?await hook({model,operation,args,query}):await query(args);
        return transform?transform(row):row;
      });
    }
  }
  return api as Store;
}
