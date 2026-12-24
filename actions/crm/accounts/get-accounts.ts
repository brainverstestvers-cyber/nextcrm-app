"use server";
import { crmDb } from "@/lib/supabase/db";
import {
  requireAuthenticated,
  accountReadScopeWhere,
  AuthenticationError,
} from "@/lib/authz";

export const getAccounts = async () => {
  try {
    const user = await requireAuthenticated({ partner: true });
    const accounts = await crmDb.crm_Accounts.findMany({
      where: accountReadScopeWhere(user),
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    return { data: accounts };
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return { error: "Unauthorized" };
    }
    return { error: "Failed to fetch accounts" };
  }
};
