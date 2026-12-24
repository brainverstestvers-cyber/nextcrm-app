"use server";
import {z} from "zod";
import {hr,ingest,downloadResume} from "@/lib/supabase/hiring";
import {candidateSchema,vacancySchema,type Recruitment} from "@/lib/astrotalk/recruitment";

export async function hiringList(){
 const {db}=await hr();
 const {data,error}=await db.rpc("crm_recruiting_list");
 if(error)throw Error("Hiring data unavailable");
 return data as Recruitment;
}
export async function createVacancy(input:unknown){
 const job=vacancySchema.parse(input);
 const {db,actor}=await hr();
 const {error}=await db.from("RecruitingJob").insert({...job,createdBy:actor});
 if(error)throw Error("Check the job code");
}
export async function setVacancy(id:string,active:boolean){
 const {db}=await hr();
 const {error}=await db.from("RecruitingJob").update({active:z.boolean().parse(active)}).eq("id",z.string().uuid().parse(id));
 if(error)throw Error("Job update failed");
}
export async function importApplicants(code:string,input:unknown){
 await hr();
 const batch=z.array(candidateSchema.omit({applicationId:true})).min(1).max(250).parse(input);
 return ingest(z.string().trim().min(2).max(100).parse(code),batch.map(r=>({...r,source:r.source==="LinkedIn Apply Connect"?"Manual":r.source})));
}
export async function signedResume(id:string){
 return downloadResume(z.string().uuid().parse(id));
}
