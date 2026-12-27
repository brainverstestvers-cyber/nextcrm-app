import {Desk} from "./desk";
import {Studio} from "./studio";
import {previewActive} from "@/actions/astrotalk/demo";
import {readWork} from "@/actions/astrotalk/desk";
import {deskSettings} from "@/actions/astrotalk/preferences";
import {loadConsultations} from "@/actions/astrotalk/consultations";
import { DepartmentPicker } from "./department-picker";
import { AdminPanel } from "./admin-panel";
import { manageAccess, previewAssignments } from "@/actions/astrotalk/access";
import {teamId,pickTeam} from "@/lib/astrotalk/desks";
import type { Metadata } from "next";
import { getOperationsStaff, getOperationsQueue, getOperationsMemberships, staffDepartments } from "@/lib/supabase/operations";
import { OperationsSignIn } from "./sign-in";
import { Workspace } from "./workspace";
import "./workspace.css";

export const metadata: Metadata = { title: "Astrotalk CRM", description: "Employee workspace for Astrotalk operations" };

export default async function AstrotalkOperations({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preview=await previewActive();
  const params = await searchParams;
  const filters: Record<string,string> = {};
  for (const key of ["department","view","status","workflow","priority","q","page"]) {
    const value = params[key];
    if (typeof value === "string" && value.trim()) filters[key] = value.trim().slice(0,160);
  }
  const landing = !filters.view && !filters.department;
  if (preview && (preview === "demo" || teamId(preview))) {
    const overview = preview === "demo";
    if (overview && filters.view === "admin") return <AdminPanel initial={await manageAccess({op:"list"})} demo/>;
    const allowed = await previewAssignments();
    const email = (preview === "people" ? "hr" : preview) + "@astrotalk.test";
    if (overview && filters.view === "studio") return <Studio/>;
    const id = pickTeam(allowed, filters.department, overview);
    if (!id) return <DepartmentPicker email={email} allowed={allowed} demo studio={overview}/>;
    return <Desk key={email+id} id={id} actor="demo" email={email} demo admin={overview} initial={[]}/>;
  }
  const user = await getOperationsStaff();
  if (!user) return <OperationsSignIn verificationError={params.authError === "1"} />;
  const allowed = staffDepartments(user);
  const admin = user.role === "admin";
  if (admin && filters.view === "admin") return <AdminPanel initial={await manageAccess({op:"list"})}/>;
  if ((admin && landing) || !allowed.length) return <DepartmentPicker email={user.email} allowed={allowed} admin={admin}
    studio={!!process.env.DATABASE_URL && (admin || allowed.includes("astrologers"))}/>;
  const department=pickTeam(allowed,filters.department,admin);
  if(department)filters.department=department;
  else delete filters.department;
  if(filters.view==="studio"&&(admin||allowed.includes("astrologers"))&&process.env.DATABASE_URL)
    return <Studio admin={admin} section={admin?0:3} initial={await loadConsultations()}/>;
  if(department&&(!filters.view||filters.view==="desk"||(!admin&&["studio","access","admin"].includes(filters.view)))) {
    const [initial,settings]=await Promise.all([readWork(department),deskSettings(department).catch(()=>null)]);
    return <Desk studio={!!process.env.DATABASE_URL && department==="astrologers"} linkedin={department==="people" && !!(process.env.LINKEDIN_APPLICATION_ID&&process.env.LINKEDIN_CLIENT_SECRET)} key={user.id+department} id={department} actor={user.id} email={user.email} admin={admin} manager={user.role==="manager"} initial={initial} settings={settings}/>;
  }
  if (filters.view === "access" && !admin) delete filters.view;
  const [queue, memberships] = await Promise.all([
    getOperationsQueue(filters,user.id),
    admin && filters.view === "access" ? getOperationsMemberships() : Promise.resolve([]),
  ]);
  return <Workspace key={JSON.stringify(filters)} {...{queue, filters, allowed, admin, memberships}}
    studio={!!process.env.DATABASE_URL} email={user.email} actor={user.id} />;
}
