import { cache } from "react";
import { crmDb } from "@/lib/supabase/db";
import { requireAuthenticated, AuthenticationError } from "@/lib/authz";

export const getProductsFull = cache(async () => {
  try {
    await requireAuthenticated();
  } catch (e) {
    if (e instanceof AuthenticationError) return [];
    throw e;
  }
  const products = await crmDb.crm_Products.findMany({
    where: { deletedAt: null },
    include: {
      category: true,
      created_by_user: { select: { id: true, name: true } },
      _count: { select: { accountProducts: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return products;
});
