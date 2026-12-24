import { crmDb } from "@/lib/supabase/db";

export const getEmployees = async () => {
  const data = await crmDb.employees.findMany({});
  return data;
};
