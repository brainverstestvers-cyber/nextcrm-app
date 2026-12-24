"use server";

import { createClient } from "@/lib/supabase/server";
import { reportSchema } from "@/lib/astrotalk/analytics";

export async function salesReport(team:string, iso:string, span:number, goal?:number) {
  // Database grants check role, membership, supported currencies, period and goal.
  const db=await createClient();
  const {data,error}=await db.rpc("crm_sales_report",{team,iso,span,goal});
  if(error) throw Error("Sales report unavailable");
  return reportSchema.parse(data);
}
