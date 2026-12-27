"use server";
import { createClient } from "@/lib/supabase/server";
import { getOperationsStaff,staffDepartments } from "@/lib/supabase/operations";
import { teamId,workSchema,type Work } from "@/lib/astrotalk/desks";

async function authorize(department:string) {
  const user=await getOperationsStaff();
  if(!user||!teamId(department)||!staffDepartments(user).includes(department)) throw Error("Department access required");
  return createClient();
}

export async function readWork(department:string) {
  const db=await authorize(department);
  const records:Work[]=[];
  for(let offset=0;;offset+=200) {
    const result=await db.from("OperationsCase").select("*,events:OperationsCaseEvent(action,createdAt)")
      .eq("department",department).not("details","is",null)
      .order("id").range(offset,offset+199).order("createdAt",{referencedTable:"events",ascending:false}).limit(10,{referencedTable:"events"});
    if(result.error)throw Error("Could not load department work");
    const ids=Array.from(new Set(result.data.flatMap(r=>r.ownerId?[r.ownerId]:[])));
    const names=ids.length?await db.rpc("crm_case_people",{ids}):{data:{},error:null};
    if(names.error) throw Error("Could not load owners");
    const people=names.data as Record<string,string>;
    for(const row of result.data){
      const parsed=workSchema.safeParse({...row,assignment:"keep"});
      if(!parsed.success)throw Error("Invalid department record "+row.caseNumber);
      records.push({...parsed.data,id:row.id,version:row.version,ownerId:row.ownerId,
        owner:row.ownerId?people[row.ownerId]||"Employee":null,createdAt:row.createdAt+"Z",dueAt:row.dueAt+"Z",
        resolvedAt:row.resolvedAt,caseNumber:row.caseNumber,history:row.events.map(e=>e.action)});
    }
    if(result.data.length<200)break;
  }
  return records;
}

export async function saveWork(input:unknown){
  const payload=workSchema.parse(input);
  const db=await authorize(payload.department);
  const {error}=await db.rpc("crm_save_work",{payload});
  if(error)throw Error("Check ownership or reload to see recent changes.");
  return readWork(payload.department);
}
