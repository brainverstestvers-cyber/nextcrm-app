"use server";

import { createClient } from "@/lib/supabase/server";
import { breakdownInput, buckets, upload, type Slice } from "@/lib/astrotalk/breakdowns";
import { reportSchema } from "@/lib/astrotalk/analytics";

export async function salesReport(team:string, iso:string, span:number, goal?:number) {
  if(team!=="sales") throw Error("Sales access required");
  // Database grants check role, membership, supported currencies, period and goal.
  const db=await createClient();
  const {data,error}=await db.rpc("crm_sales_report",{team,iso,span,goal});
  if(error) throw Error("Sales report unavailable");
  return reportSchema.parse(data);
}

export async function salesBreakdown(input:Slice) {
  const payload=breakdownInput.parse(input);
  if(payload.team!=="sales") throw Error("Sales access required");
  const db=await createClient();
  const {data,error}=await db.rpc("crm_sales_breakdown",{payload});
  if(error)throw Error("Report unavailable");
  return buckets.parse(data);
}

export async function importDimensions(input:unknown) {
  const records=upload.parse(input);
  const db=await createClient();
  const {data,error}=await db.rpc("crm_import_order_dimensions",{records});
  if(error)throw Error("Order details could not be saved");
  return data;
}
