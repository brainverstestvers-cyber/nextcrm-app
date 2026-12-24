import { crmDb } from "@/lib/supabase/db";

export const getSaleStages = async () => {
  const data = await crmDb.crm_Opportunities_Sales_Stages.findMany({
    orderBy: {
      probability: "asc",
    },
  });
  return data;
};
