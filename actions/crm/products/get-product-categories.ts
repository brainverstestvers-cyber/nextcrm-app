import { cache } from "react";
import { crmDb } from "@/lib/supabase/db";

export const getProductCategories = cache(async () => {
  const categories = await crmDb.crm_ProductCategories.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });
  return categories;
});
