"use server";
import {z} from "zod";
import {staffAction,downloadResume} from "@/lib/supabase/hiring";
import {candidateSchema,vacancySchema,type Recruitment} from "@/lib/astrotalk/recruitment";

export async function hiringList(){
 return staffAction<Recruitment>("list");
}
export async function createVacancy(input:unknown){
 const job=vacancySchema.parse(input);
 await staffAction("new_job",job);
}
export async function setVacancy(id:string,active:boolean){
 await staffAction("toggle",{id:z.string().uuid().parse(id),active:z.boolean().parse(active)});
}
export async function importApplicants(code:string,input:unknown){

 const batch=z.array(candidateSchema.omit({applicationId:true})).min(1).max(250).parse(input);
 return staffAction<{created:number;duplicates:number}>("import",{code:z.string().trim().min(2).max(100).parse(code),applicants:batch.map(r=>({...r,source:r.source==="LinkedIn Apply Connect"?"Manual":r.source}))});
}
export async function signedResume(id:string){
 return downloadResume(z.string().uuid().parse(id));
}
