"use server";

import { crmDb } from "@/lib/supabase/db";

export const getIndustries = async () => {
  const data = await crmDb.crm_Industry_Type.findMany({});
  return data;
};
