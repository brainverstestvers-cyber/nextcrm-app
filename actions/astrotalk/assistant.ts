"use server";

import {readWork} from "./desk";
import {teamId,desks,employeeTeams} from "@/lib/astrotalk/desks";
import {playbooks} from "@/lib/astrotalk/briefing";
import {briefingData,instruction,requestSchema} from "@/lib/astrotalk/copilot";
import {getOperationsStaff} from "@/lib/supabase/operations";

export async function teamBrief(team:string,input:unknown){
 if(!teamId(team))throw Error("Invalid department");
 const {mode,hours,workflow,language}=requestSchema(team).parse(input);
 const staff=await getOperationsStaff();
 if(!staff)throw Error("Sign in first");
 if(staff.role!=="admin"&&!employeeTeams(staff.departments).includes(team))throw Error("Department access required");
 const rows=await readWork(team);
 if(!process.env.OPENAI_API_KEY&&!process.env.DATABASE_URL)return null;
 // Never send résumés, names, case notes, contacts, or identifiers to a model.
 const summary={department:desks[team].name,procedure:playbooks[team],
   ...briefingData(team,rows,Date.now(),hours,workflow)};
 const client=process.env.DATABASE_URL?await (await import("@/lib/openai")).openAiHelper(staff.id):
  new (await import("openai")).default({apiKey:process.env.OPENAI_API_KEY});
 if(!client)return null;
 const response=await client.chat.completions.create({
  model:process.env.CRM_ASSISTANT_MODEL||"gpt-4.1-mini",store:false,max_completion_tokens:400,
  messages:[{role:"system",content:"Advise an Astrotalk department lead. Use only the provided procedure and counts. Risk groups may overlap. Do not invent facts, deadlines or causes. No individual employment, payout, refund or disciplinary decisions. Never claim actions were executed. Plain text, at most 120 words in "+language+"."},
   {role:"user",content:instruction(team,mode)+"\n"+JSON.stringify(summary)}]
 },{timeout:30000,maxRetries:0});
 return response.choices[0]?.message.content||null;
}
