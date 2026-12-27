"use server";
import { crmDb } from "@/lib/supabase/db";
import { requireAuthenticated, AuthenticationError } from "@/lib/authz";
import { getReportScope } from "@/lib/authz/scopes/report-scope";

export const getTasksCount = async () => {
  try {
    const user = await requireAuthenticated({ partner: true });
    if (user.role === "admin" || user.role === "manager") {
      return await crmDb.tasks.count();
    }
    // user: his own tasks; partner (no projects) and other roles: none.
    return await crmDb.tasks.count({ where: getReportScope(user).task });
  } catch (e) {
    if (e instanceof AuthenticationError) return 0;
    throw e;
  }
};

export const getUsersTasksCount = async (userId: string) => {
  const user = await requireAuthenticated({ partner: true });
  const data = await crmDb.tasks.count({
    where: {
      AND: [{ user: userId }, getReportScope(user).task],
    },
  });
  return data;
};
