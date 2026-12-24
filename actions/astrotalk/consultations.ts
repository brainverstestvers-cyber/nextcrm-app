"use server";

import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { getOperationsStaff } from "@/lib/supabase/operations";
import { pool } from "@/lib/supabase/base";
import { commands, validateChange, type Book } from "@/lib/astrotalk/consultations";

async function access(){
  const user=await getOperationsStaff();
  if(!user||(user.role!=="admin"&&!user.departments.includes("astrologers"))||!process.env.DATABASE_URL)throw Error("Employee access required");
  return {id:user.id,admin:user.role==="admin"};
}
async function read(db:PoolClient,user:Awaited<ReturnType<typeof access>>):Promise<Book>{
  const data:Book={profiles:[],experts:[],sessions:[],orders:[]};
  for(const [key,source] of Object.entries({
    experts:'"AstrologerProfile" x',
    profiles:'"AstrologyProfile" x',
    sessions:'"ConsultationSession" x',
    orders:'"RemedyOrder" x'
  })){
    const filter=key==="experts"?'x."userId"=$1':key==="sessions"?'x."astrologerId" in (select id from public."AstrologerProfile" where "userId"=$1)':
      'exists (select 1 from public."ConsultationSession" c join public."AstrologerProfile" a on a.id=c."astrologerId" where a."userId"=$1 and '+(key==="orders"?'c.id=x."sessionId"':'c."profileId"=x.id')+')';
    const result=await db.query('select to_jsonb(x) as row from public.'+source+(user.admin?'':' where '+filter),user.admin?[]:[user.id]);
    data[key as keyof Book]=result.rows.map(({row})=>row);
  }
  return data;
}
export async function loadConsultations(){
  const user=await access();
  const db=await pool.connect();
  try{return await read(db,user)}finally{db.release()}
}
export async function saveConsultation(input:unknown){
  const user=await access();
  const c=commands.parse(input);
  if(!user.admin&&!["shift","session"].includes(c.action))throw Error("Administrator required");
  const db=await pool.connect();
  try{
    await db.query("begin isolation level serializable");
    const current=await read(db,user);
    validateChange(current,c);
    // Table and column names below come exclusively from the validated command schemas.
    const insert=async(table:string,fields:Record<string,unknown>)=>{
      const keys=Object.keys(fields).map(k=>'"'+k+'"');
      await db.query('insert into public."'+table+'" ('+keys.join()+') values ('+keys.map((_,i)=>'$'+(i+1)).join()+')',Object.values(fields));
    };
    switch(c.action){
      case "expert":await insert("AstrologerProfile",c.data);break;
      case "profile":{
        const contactId=c.data.contactId||randomUUID();
        if(!c.data.contactId){
          const account=randomUUID();
          await insert("crm_Accounts",{id:account,__v:0,name:c.data.name});
          await insert("crm_Contacts",{id:contactId,account,last_name:c.data.name,assigned_to:user.id,createdBy:user.id});
        }
        await insert("AstrologyProfile",{...c.data,contactId,isPrimary:!current.profiles.some(p=>p.contactId===contactId)});
        break;
      }
      case "primary":{
        const p=current.profiles.find(p=>p.id===c.id);
        if(!p)throw Error("Chart unavailable");
        await db.query('update public."AstrologyProfile" set "isPrimary"=false where "contactId"=$1',[p.contactId]);
        await db.query('update public."AstrologyProfile" set "isPrimary"=true where id=$1',[p.id]);break;
      }
      case "shift":
        if(!current.experts.some(a=>a.id===c.id))throw Error("Access denied");
        await db.query('update public."AstrologerProfile" set shift=$1 where id=$2',[c.shift,c.id]);break;
      case "book":
        await insert("ConsultationSession",{...c.data,status:"Scheduled",createdBy:user.id,commission:current.experts.find(a=>a.id===c.data.astrologerId)!.commission});break;
      case "session":
        await db.query('update public."ConsultationSession" set status=$1,summary=$2,recommendations=$3,"followUpDate"=$4 where id=$5',[c.status,c.summary,c.recommendations,c.followUpDate,c.id]);break;
      case "remedy":await insert("RemedyOrder",{...c.data,status:"Sankalp pending"});break;
      case "move":await db.query('update public."RemedyOrder" set status=$1,tracking=$2,pandit=$3,sankalp=$4 where id=$5',[c.status,c.tracking,c.pandit,c.sankalp,c.id]);break;
      case "invoice":{
        const order=c.kind==="remedy"?current.orders.find(o=>o.id===c.id):null;
        const s=current.sessions.find(s=>s.id===(order?.sessionId||c.id));
        const item=c.kind==="remedy"?order:s;
        if(!s||!item||item.invoiceId||s.status!=="Completed")throw Error("Invalid invoice request");
        const profile=current.profiles.find(p=>p.id===s.profileId)!;
        const {rows}=await db.query('select account from public."crm_Contacts" where id=$1',[profile.contactId]);
        if(!rows[0]?.account)throw Error("Client account required");
        const id=randomUUID(),vat=Math.round(item.fee*c.rate)/100,total=Math.round((item.fee+vat)*100)/100;
        await insert("Invoices",{id,updatedAt:new Date(),createdBy:user.id,accountId:rows[0].account,currency:"INR",subtotal:item.fee,vatTotal:vat,grandTotal:total,balanceDue:total});
        await insert("Invoice_LineItems",{id:randomUUID(),invoiceId:id,position:1,description:order?.title||s.category+" consultation",quantity:1,unitPrice:item.fee,taxRateSnapshot:c.rate,lineSubtotal:item.fee,lineVat:vat,lineTotal:total});
        await db.query('update public."'+(order?'RemedyOrder':'ConsultationSession')+'" set "invoiceId"=$1 where id=$2',[id,c.id]);
        break;
      }
    }
    const data=await read(db,user);
    await db.query("commit");
    return data;
  }catch(err){
    await db.query("rollback");
    throw err;
  }finally{db.release()}
}
