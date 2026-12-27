import { crmDb } from "@/lib/supabase/db";

export const getSalesType = async () => {
  const data = await crmDb.crm_Opportunities_Type.findMany({});
  return data;
};
