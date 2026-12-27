import "server-only";
import { employeeTeams } from "@/lib/astrotalk/desks";
import { z } from "zod";
import { createClient } from "./server";
import { departments } from "@/lib/astrotalk/departments";

const staffSchema = z.object({ id: z.string().uuid(), role: z.enum(["user", "manager", "admin"]), email: z.string(), departments: z.array(z.string()) });
export async function getOperationsStaff() {
  const db = await createClient();
  const { data: auth, error: authError } = await db.auth.getUser();
  if (authError || !auth.user) return null;
  const { data, error } = await db.rpc("crm_staff_context");
  if (error) throw new Error("Could not load employee access");
  return data ? staffSchema.parse(data) : null;
}

const workload = z.array(z.object({
  department: z.string(), active: z.number(), resolved: z.number(), overdue: z.number(),
  unassigned: z.number(), mine: z.number(), followups: z.number(),
}));

export async function getOperationsQueue(filters: Record<string, string>, actor: string) {
  const db = await createClient();
  const page = Math.min(100000, Math.max(1, Number.parseInt(filters.page, 10) || 1));
  const size = 20;
  const now = new Date().toISOString();
  const view = filters.view || "active";
  let query = db.from("OperationsCase").select("*, events:OperationsCaseEvent(*)", { count: "exact" })
    .order(view === "followups" ? "followUpAt" : view === "resolved" ? "updatedAt" : "dueAt", { ascending: view !== "resolved" })
    .order("id").range((page-1)*size, page*size-1)
    .order("createdAt", { referencedTable: "events", ascending: false }).limit(25, { referencedTable: "events" });
  if (filters.department) query = query.eq("department", filters.department);
  if (filters.priority) query = query.eq("priority", filters.priority);
  if (filters.workflow) query = query.eq("workflow", filters.workflow);
  if (view === "resolved") query = query.eq("status", "resolved");
  else if (view !== "all") query = query.neq("status", "resolved");
  if (filters.status) query = query.eq("status", filters.status);
  if (view === "mine") query = query.eq("ownerId", actor);
  if (view === "unassigned") query = query.is("ownerId", null);
  if (view === "overdue") query = query.lt("dueAt", now);
  if (view === "followups") query = query.lte("followUpAt", now);
  if (filters.q) {
    const number = /^(?:AT-)?(\d{1,12})$/i.exec(filters.q);
    const pattern = '"%' + filters.q.slice(0,160).replace(/[\\%"_*]/g, (char) => "\\" + char) + '%"';
    query = query.or("title.ilike." + pattern + ",externalRef.ilike." + pattern +
      (number ? ",caseNumber.eq." + number[1] : ""));
  }
  const [items, summary] = await Promise.all([query, db.rpc("crm_workload")]);
  if (items.error || summary.error) throw new Error("Could not load the operations queue");
  const cases = items.data;
  const actors = new Set<string>();
  for (const item of cases) {
    if (item.ownerId) actors.add(item.ownerId);
    for (const event of item.events) actors.add(event.actorId);
  }
  const names = actors.size ? await db.rpc("crm_case_people", {ids:Array.from(actors)}) : {data:{},error:null};
  if (names.error) throw new Error("Could not load employee names");
  return {
    cases, page, size, asOf: now, count: items.count ?? 0, summary: workload.parse(summary.data),
    people: z.record(z.string(),z.string()).parse(names.data),
  };
}

export type Queue = Awaited<ReturnType<typeof getOperationsQueue>>;
export type CaseRecord = Queue["cases"][number];

export function staffDepartments(staff: z.infer<typeof staffSchema>) {
  return staff.role === "admin" ? departments.map((item) => item.id) : employeeTeams(staff.departments);
}

export async function getOperationsMemberships() {
  const db = await createClient();
  const { data, error } = await db.rpc("crm_list_memberships");
  if (error) throw new Error("Could not load department memberships");
  return z.array(z.object({ userId: z.string(), email: z.string(), department: z.string() })).parse(data);
}
