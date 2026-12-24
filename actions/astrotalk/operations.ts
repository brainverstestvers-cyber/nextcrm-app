"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { priorities, statuses } from "@/lib/astrotalk/departments";

// Database RPCs enforce authorization and atomic case/history changes.
export async function createOperationsCase(form: FormData) {
  const payload = z.object({
    title: z.string().trim().min(5).max(160), description: z.string().trim().min(10).max(4000),
    department: z.string(), workflow: z.string(), priority: z.enum(priorities), externalRef: z.string().trim().max(120),
  }).parse(Object.fromEntries(form));
  const db = await createClient();
  const { error } = await db.rpc("crm_create_case", { payload });
  if (error) throw new Error("Case could not be created. Check department access and fields.");
  revalidatePath("/[locale]/astrotalk", "page");
}

export async function updateOperationsCase(form: FormData) {
  const payload = z.object({
    id: z.string().uuid(), status: z.enum(statuses), department: z.string(),
    resolution: z.string().trim().max(2000), version: z.coerce.number().int().nonnegative(),
    assignment: z.enum(["keep", "claim", "release"]).optional(),
    followUpAt: z.union([z.literal(""), z.iso.datetime()]).optional(),
  }).parse(Object.fromEntries(form));
  if (payload.status === "resolved" && payload.resolution.length < 10) throw new Error("Add a resolution of at least 10 characters");
  const db = await createClient();
  const { error } = await db.rpc("crm_update_case", { payload });
  if (error) throw new Error("Case unavailable or changed. Reload and check department access.");
  revalidatePath("/[locale]/astrotalk", "page");
}

export async function setOperationsMembership(form: FormData) {
  const payload = z.object({ email: z.string().trim().email(), department: z.string(), mode: z.enum(["grant", "revoke"]) }).parse(Object.fromEntries(form));
  const db = await createClient();
  const { error } = await db.rpc("crm_set_membership", { payload });
  if (error) throw new Error("Administrator access and an active employee are required.");
  revalidatePath("/[locale]/astrotalk", "page");
}

export async function addEmployee(form: FormData) {
  const payload = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    department: z.string().min(1),
  }).parse(Object.fromEntries(form));
  const db = await createClient();
  const { error } = await db.rpc("crm_add_employee", { payload });
  if (error) throw new Error("Could not add employee");
  revalidatePath("/[locale]/astrotalk", "page");
}
