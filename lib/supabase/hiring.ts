import "server-only";
import {createClient as sessionClient} from "./server";
import type {Json} from "./database.types";
import { createClient } from "@supabase/supabase-js";
import {randomUUID} from "node:crypto";
import {getOperationsStaff} from "./operations";
import type {Candidate} from "@/lib/astrotalk/recruitment";

export function intakeClient(){
 const key=process.env.SUPABASE_SECRET_KEY;
 if(!key)throw Error("Server-side hiring access not configured");
 return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export async function hr(){
 const staff=await getOperationsStaff();
 if(!staff||!(staff.role==="admin"||staff.departments.includes("people")))throw Error("HR membership required");
 return {db:await sessionClient(),actor:staff.id};
}
export async function staffAction<T>(op:string,payload:Json={}){
 const {db}=await hr();
 const {data,error}=await db.rpc("crm_hr_action",{op,payload});
 if(error)throw Error("Recruitment action unavailable");
 return data as T;
}
export async function ingest(code:string,applicants:Candidate[]){
 const {data,error}=await intakeClient().rpc("crm_recruit",{job_code:code,applicants});
 if(error)throw Error("Check the requisition and application data");
 return data as {created:number;duplicates:number};
}
const bucket="hr-resumes";
export const maxResume=5*1024*1024;
export async function attach(id:string,bytes:Buffer,staff=false){
 if(!bytes.length||bytes.length>maxResume)throw Error("File too large");
 const pdf=bytes.toString("ascii",0,5)==="%PDF-";
 const docx=bytes.readUInt16LE(0)===0x4b50&&bytes.includes(Buffer.from("word/document.xml"));
 if(!pdf&&!docx)throw Error("Use PDF or DOCX");
 const service=staff?null:intakeClient();
 const storage=service?.storage??(await hr()).db.storage;
 const info=await storage.getBucket(bucket);
 if(info.error){
   const attempt=await storage.createBucket(bucket,{public:false,fileSizeLimit:maxResume,allowedMimeTypes:["application/pdf","application/vnd.openxmlformats-officedocument.wordprocessingml.document"]});
   if(attempt.error){
    const again=await storage.getBucket(bucket);
    if(again.error||again.data.public)throw Error("Missing private storage");
   }
 }else if(info.data.public)throw Error("Resume storage must be private");
 const name="resume."+(pdf?"pdf":"docx"),key=id+"/"+randomUUID()+"-"+name;
 const uploaded=await storage.from(bucket).upload(key,bytes,{contentType:pdf?"application/pdf":"application/vnd.openxmlformats-officedocument.wordprocessingml.document",upsert:false});
 if(uploaded.error)throw Error("Resume upload failed");
 if(!service){await staffAction("link",{id,key,name});return}
 const result=await service.from("RecruitingApplicant").update({resumeKey:key,resumeName:name}).eq("id",id).is("resumeKey",null).select("id");
 if(result.error||!result.data.length){
  await storage.from(bucket).remove([key]);
  if(result.error)throw Error("Could not link resume");
 }
}
export async function downloadResume(id:string){
 const {db}=await hr();
 const data=await staffAction<{resumeKey:string;resumeName:string}>("document",{id});
 if(!data?.resumeKey?.startsWith(id+"/"))throw Error("Missing file");
 const signed=await db.storage.from(bucket).createSignedUrl(data.resumeKey,60,{download:data.resumeName});
 if(signed.error)throw Error("Could not sign download");
 return signed.data.signedUrl;
}
