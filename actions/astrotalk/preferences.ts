"use server";

import { z } from "zod";
import { teamId } from "@/lib/astrotalk/desks";
import { preferences, settingsSchema } from "@/lib/astrotalk/copilot";
import { createClient } from "@/lib/supabase/server";

export async function deskSettings(team:string, scope:unknown="read", settings:unknown=null) {
  if(!teamId(team)) throw Error("Invalid department");
  const operation=z.enum(["read","personal","shared"]).parse(scope);
  const value=preferences(team).nullable().parse(settings);
  const db=await createClient();
  // The RPC resolves the employee from auth.uid() and authorizes every write.
  const {data,error}=await db.rpc("crm_desk_preferences",{team,scope:operation,settings:value});
  if(error) throw Error("Department settings unavailable");
  return settingsSchema(team).parse(data);
}
