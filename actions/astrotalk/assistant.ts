"use server";

import {readWork} from "./desk";
import {teamId,metrics,desks} from "@/lib/astrotalk/desks";
import {plan,playbooks} from "@/lib/astrotalk/briefing";
import {getOperationsStaff} from "@/lib/supabase/operations";

export async function teamBrief(team:string,mode:string){
 if(!teamId(team)||!["Daily plan","Handover","Bottlenecks"].includes(mode))throw Error("Invalid request");
 const staff=await getOperationsStaff();
 if(!staff)throw Error("Sign in first");
 const rows=await readWork(team);
 const now=Date.now(),list=plan(team,rows,now);
 const workload=metrics(team,rows,now);
 if(!process.env.OPENAI_API_KEY&&!process.env.DATABASE_URL)return null;
 // Never send résumés, names, case notes, contacts, or identifiers to a model.
 const flags: Record<string,number>={};
 for(const item of list)for(const f of item.flags)flags[f]=(flags[f]||0)+1;
 const summary={department:desks[team].name,procedure:playbooks[team],open:workload.open,overdue:workload.overdue,due:workload.due,completed:workload.completed,flags};
 const client=process.env.DATABASE_URL?await (await import("@/lib/openai")).openAiHelper(staff.id):
  new (await import("openai")).default({apiKey:process.env.OPENAI_API_KEY});
 if(!client)return null;
 const response=await client.chat.completions.create({
  model:process.env.CRM_ASSISTANT_MODEL||"gpt-4.1-mini",store:false,max_completion_tokens:400,
  messages:[{role:"system",content:"Help the Astrotalk department lead. Use only the counts and procedure supplied. Write three concise next steps. No individual employment, payout, refund or disciplinary decisions. Never claim to have executed actions."},
   {role:"user",content:mode+" "+JSON.stringify(summary)}]
 });
 return response.choices[0]?.message.content||null;
}
