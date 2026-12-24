"use server";
import { crmDb } from "@/lib/supabase/db";
import {
  requireAuthenticated,
  assertCanWriteTemplate,
  AuthenticationError,
  AuthorizationError,
} from "@/lib/authz";

export const deleteTemplate = async (id: string) => {
  let user;
  try {
    user = await requireAuthenticated();
  } catch (e) {
    if (e instanceof AuthenticationError) return { error: "Unauthorized" };
    throw e;
  }

  try {
    await assertCanWriteTemplate(user, id);
  } catch (e) {
    if (e instanceof AuthorizationError) return { error: "Not found" };
    throw e;
  }

  return crmDb.crm_campaign_templates.update({
    where: { id },
    data: { deletedAt: new Date(), deletedBy: user.id },
  });
};
