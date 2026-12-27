"use server";

import { cookies } from "next/headers";
import { createHmac } from "node:crypto";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { desks, employeeTeams, teamId, teamIds } from "@/lib/astrotalk/desks";
import { previewActive } from "./demo";

const selection = z.array(z.string().refine(teamId)).max(teamIds.length);
const change = z.discriminatedUnion("op", [
  z.object({ op: z.literal("list") }),
  z.object({ op: z.literal("create"), name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254), departments: selection.length(1) }),
  z.object({ op: z.literal("save"), id: z.string(), departments: selection.max(1), expected: selection }),
]);
const directory = z.object({
  employees: z.array(z.object({ id: z.string(), name: z.string(), email: z.string(),
    active: z.boolean(), departments: selection })),
  events: z.array(z.object({ at: z.string(), email: z.string(), actor: z.string(),
    action: z.string(), department: z.string() })),
});
export type Directory = z.infer<typeof directory>;
type Change = z.infer<typeof change>;

const demoKey = "astrotalk-sample-teams";
const sign = (text: string) => createHmac("sha256", process.env.CRM_PREVIEW_SECRET!)
  .update("teams:" + text).digest("hex");

async function demoDirectory() {
  const [body, mac] = ((await cookies()).get(demoKey)?.value || "").split(".");
  const overrides: Record<string, Array<keyof typeof desks>> = body && sign(body) === mac
    ? JSON.parse(Buffer.from(body, "base64url").toString()) : {};
  return teamIds.map(id => ({ id, name: desks[id].name + " demo",
    email: (id === "people" ? "hr" : id) + "@astrotalk.test",
    active: true, departments: overrides[id] ?? [id] }));
}

export async function previewAssignments() {
  const current = await previewActive();
  if (!current) return [];
  return current === "demo" ? teamIds : employeeTeams((await demoDirectory()).find(e => e.id === current)?.departments ?? []);
}

export async function manageAccess(input: Change): Promise<Directory> {
  const payload = change.parse(input);
  const preview = await previewActive();
  if (preview) {
    if (preview !== "demo" || payload.op === "create") throw Error("Demo administrator required");
    const employees = await demoDirectory();
    if (payload.op === "save") {
      const target = employees.find(e => e.id === payload.id);
      if (!target || target.departments.join() !== payload.expected.join()) throw Error("Access changed");
      target.departments = Array.from(new Set(payload.departments));
      // Preserve sample permissions across sign-outs in this browser only.
      const body = Buffer.from(JSON.stringify(Object.fromEntries(employees.map(e => [e.id, e.departments])))).toString("base64url");
      (await cookies()).set(demoKey, body + "." + sign(body), {
        httpOnly: true, sameSite: "strict", path: "/", maxAge: 3600,
      });
    }
    return { employees, events: [] };
  }
  // The RPC verifies the signed-in administrator even for direct action calls.
  const db = await createClient();
  const { data, error } = await db.rpc("crm_department_admin", { payload });
  if (error) throw Error("Access unavailable or changed");
  return directory.parse(data);
}
