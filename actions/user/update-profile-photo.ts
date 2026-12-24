"use server";
import { getSession } from "@/lib/auth-server";

import { crmDb } from "@/lib/supabase/db";
import { revalidatePath } from "next/cache";

export async function updateProfilePhoto(avatar: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  if (!avatar) throw new Error("No avatar provided");

  await crmDb.users.update({
    where: { id: session.user.id },
    data: { avatar },
  });

  revalidatePath("/[locale]/profile");
}
