"use server";
import { crmDb } from "@/lib/supabase/db";
import {
  requireAuthenticated,
  targetListReadScopeWhere,
  AuthenticationError,
} from "@/lib/authz";

export const getTargetLists = async () => {
  let user;
  try {
    user = await requireAuthenticated();
  } catch (e) {
    if (e instanceof AuthenticationError) return [];
    throw e;
  }

  const targetLists = await crmDb.crm_TargetLists.findMany({
    where: { ...targetListReadScopeWhere(user) },
    orderBy: { created_on: "desc" },
    include: {
      crate_by_user: { select: { name: true } },
      _count: { select: { targets: { where: { target: { deletedAt: null } } } } },
    },
  });
  return targetLists;
};
