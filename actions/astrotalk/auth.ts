"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function signInOperations(form: FormData) {
  const fields = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(256) }).safeParse(Object.fromEntries(form));
  if (!fields.success) return { error: "Enter your work email and password." };
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword(fields.data);
  if (error) return { error: "Could not sign in. Check your account details or contact your administrator." };
  const { data: staff, error: staffError } = await db.rpc("crm_staff_context");
  if (staffError || !staff) {
    await db.auth.signOut();
    return { error: "Your account needs active internal employee access. Contact your administrator." };
  }
  revalidatePath("/[locale]/astrotalk", "page");
  return { error: null };
}

export async function signOutOperations() {
  const db = await createClient();
  const { error } = await db.auth.signOut();
  if (error) throw new Error("Could not sign out");
  revalidatePath("/[locale]/astrotalk", "page");
}

export async function activateOperationsAccount(form: FormData) {
  const fields = z.object({ email: z.string().trim().email(), password: z.string().min(12).max(256) }).safeParse(Object.fromEntries(form));
  if (!fields.success) return { error: "Use a valid work email and a password with at least 12 characters." };
  const db = await createClient();
  const { error } = await db.auth.signUp({ ...fields.data, options: {
    emailRedirectTo: new URL("/auth/callback", process.env.NEXT_PUBLIC_APP_URL!).toString(),
  } });
  if (error) return { error: "Account activation could not be started. Try again later or contact your administrator." };
  // The database links only verified addresses to pre-provisioned staff.
  // This response never confirms whether an address has an employee profile.
  return { error: null };
}
