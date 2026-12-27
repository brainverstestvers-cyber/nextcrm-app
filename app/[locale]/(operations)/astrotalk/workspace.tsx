"use client";

import {useRef, useState, useEffect, type ReactNode} from "react";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import {AlarmClock, ArrowRight, ChartNoAxesColumn, CheckCircle2, ChevronLeft, ChevronRight, CircleUserRound, Clock3, Inbox, LogOut, Menu, Plus, RefreshCw, Search, UsersRound, UserRoundCheck, X} from "lucide-react";
import {departments, departmentById, priorities} from "@/lib/astrotalk/departments";
import {signOutOperations} from "@/actions/astrotalk/auth";
import type {Queue} from "@/lib/supabase/operations";
import {CaseCreateForm, CaseUpdateForm, StaffForms} from "./forms";
import {Brand} from "./brand";

type Props = {
  studio:boolean; filters:Record<string,string>; queue:Queue; allowed:string[]; admin:boolean;
  memberships:Array<{email:string;userId:string;department:string}>; email:string; actor:string;
};
const views = [
  ["active","Team queue",Inbox],["mine","My cases",CircleUserRound],["followups","Follow-ups due",AlarmClock],
  ["unassigned","Unassigned",UsersRound],["overdue","Overdue",Clock3],["resolved","Resolved",CheckCircle2],
] as const;
const formatter = new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
function format(value:string) { return formatter.format(new Date(/[Z+]|-\d\d:\d\d$/.test(value) ? value : value+"Z")); }

function Panel({title,children,close}:{title:string;children:ReactNode;close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog className="at-panel" ref={ref} aria-label={title} onCancel={close}>
    <div className="at-row"><h2>{title}</h2><button onClick={close} aria-label="Close"><X/></button></div>
    {children}
  </dialog>;
}

export function Workspace({studio,filters,queue,allowed,admin,memberships,email,actor}:Props) {
  const path=usePathname();
  const router=useRouter();
  const [panel,setPanel]=useState("");
  const [menu,setMenu]=useState(false);
  const [saved,setSaved]=useState("");
  const team=departmentById(filters.department);
  const visible=departments.filter(d=>allowed.includes(d.id));
  const view=filters.view || "active";
  const current=queue.cases.find(c=>c.id===panel);
  const report=view==="report", access=view==="access";
  const title=views.find(v=>v[0]===view)?.[1] ?? (report?"Team workload":access?"Staff access":"All cases");
  const total=(key:typeof views[number][0])=>queue.summary.reduce((n,row)=>n+(!team||row.department===team.id?row[key]:0),0);
  const url=(changes:Record<string,string>,reset=false)=>{
    const values:Record<string,string>={...(reset?{}:filters),page:"",...changes};
    return path+"?"+new URLSearchParams(Object.entries(values).filter(([,v])=>v)).toString();
  };
  const close=()=>setPanel("");
  const done=(message:string)=>{close();setSaved(message)};
  const newCase=()=>{setSaved("");setPanel("new")};
  const statusName=(s:string)=>s.replaceAll("_"," ");
  const now=Date.parse(queue.asOf);

  return <div className="at at-shell">
    <aside className={menu?"at-nav expanded":"at-nav"}>
      <div className="at-row"><Brand/><button className="at-mobile" onClick={()=>setMenu(false)} aria-label="Close navigation"><X/></button></div>
      <nav aria-label="Workspace" onClick={()=>setMenu(false)}>
        <small>{team?.name||"Workspace"}</small>
        <Link href={path}><ChevronLeft/>{admin?"Department selection":"My workspace"}</Link>
        {team&&<Link href={url({department:team.id},true)}><Inbox/>Department dashboard</Link>}
        {admin&&studio&&<Link href="?view=studio"><Clock3/>Consultation desk</Link>}
        {views.map(([key,label,Icon])=><Link key={key} href={url({view:key,department:filters.department||""},true)} aria-current={view===key?"page":undefined}><Icon/>{label}<b>{total(key)}</b></Link>)}
        <Link href={url({view:"report"},true)} aria-current={report?"page":undefined}><ChartNoAxesColumn/>Team workload</Link>
        {admin&&<Link href={url({view:"admin"},true)} aria-current={access?"page":undefined}><UserRoundCheck/>Admin panel</Link>}
        {visible.length>1&&<><small>Departments</small>
        {admin&&<Link href="?view=active" aria-current={!team&&!access&&!report?"true":undefined}>All departments</Link>}
        {visible.map(d=><Link key={d.id} href={url({department:d.id},true)} aria-current={team?.id===d.id?"true":undefined}>{d.name}</Link>)}</>}
      </nav>
      <footer><div><strong>{email}</strong><span>{admin?"Administrator":"Team member"}</span></div><form action={signOutOperations}><button aria-label="Sign out" title="Sign out"><LogOut/></button></form></footer>
    </aside>
    <main>
      <header className="at-row">
        <button className="at-mobile" aria-label="Navigation" onClick={()=>setMenu(true)}><Menu/></button>
        <span>Operations <ChevronRight/>{team?.name || title}</span>
        <button aria-label="Refresh workspace" title="Refresh workspace" onClick={()=>router.refresh()}><RefreshCw/></button>
      </header>
      <div className="at-content">
        <div className="at-row at-heading"><div><h1>{team?.name||title}</h1>
          <p>{team?.purpose || (report?"Open work and deadlines across your departments.":access?"Manage employee profiles and department memberships.":"Track cases across your departments. All times are in IST.")}</p></div>
          {!report&&!access&&allowed.length>0&&<button className="at-primary" onClick={newCase}><Plus/>New case</button>}
        </div>
        {saved&&<div className="at-row at-success" role="status">{saved}<button aria-label="Dismiss" onClick={()=>setSaved("")}><X/></button></div>}
        {access&&admin?<><StaffForms/><article><h2>Department memberships</h2>
          {!memberships.length&&<p>No department memberships yet. Administrators can see every department.</p>}
          {memberships.map(m=><div className="at-row at-line" key={m.userId+m.department}>{m.email}<strong>{departmentById(m.department)?.name}</strong></div>)}
        </article></>:!visible.length?<article>Ask your administrator to grant department access.</article>:<>
          <section className="at-stats" aria-label="Case totals">
            {views.filter(([key])=>["active","mine","overdue","followups"].includes(key)).map(([key,label,Icon])=>
              <Link key={key} href={url({view:key,department:filters.department||""},true)} aria-current={view===key?"page":undefined}>
                <span><Icon/>{key==="active"?"Active cases":label}</span><strong>{total(key)}</strong>
              </Link>)}
          </section>
          {report?<article className="at-table"><table><thead><tr><th>Department</th><th>Active</th><th>Unassigned</th><th>Overdue</th><th>Follow-ups due</th><th>Resolved</th></tr></thead>
            <tbody>{visible.map(d=><tr key={d.id}><td><Link href={url({department:d.id},true)}>{d.name}</Link></td>
              {(["active","unassigned","overdue","followups","resolved"] as const).map(key=><td key={key}>
                <Link href={url({department:d.id,view:key},true)}>{queue.summary.find(r=>r.department===d.id)?.[key]??0}</Link>
              </td>)}</tr>)}</tbody></table></article>:
          <article className="at-list">
            <div className="at-row"><h2>{title} <small>({queue.count})</small></h2>
            <Link href={url({view:"all",department:filters.department||""},true)}>All statuses <ArrowRight/></Link></div>
            <form method="get" className="at-filters">
              <input type="hidden" name="view" value={view}/>
              <label className="at-search"><Search/><input type="search" aria-label="Search cases" name="q" placeholder="Title, case number or reference" defaultValue={filters.q} maxLength={160}/></label>
              <select aria-label="Department" name="department" value={team?.id||""} onChange={e=>router.push(url({department:e.target.value,workflow:""}))}>
                {admin&&<option value="">All departments</option>}{visible.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {team&&<select name="workflow" aria-label="Workflow" defaultValue={filters.workflow}><option value="">All workflows</option>{team.workflows.map(w=><option key={w}>{w}</option>)}</select>}
              <select aria-label="Priority" name="priority" defaultValue={filters.priority}><option value="">All priorities</option>{priorities.map(p=><option key={p}>{p}</option>)}</select>
              <button className="at-secondary">Filter</button>
              <Link href={url({view},true)}>Clear</Link>
            </form>
            {!queue.cases.length?<div className="at-empty">
              <Inbox size={36}/><h2>No cases here</h2>
              <p>{filters.q||filters.priority||filters.workflow?"Try another search or clear the filters.":view==="active"?"Create a case to start tracking work in this queue.":"There are no matching cases in this view."}</p>
              <Link href={url({view:"all"},true)}>Browse all cases <ArrowRight/></Link>
            </div>:<div className="at-table"><table><thead><tr><th>Case</th><th>Department</th><th>Owner</th><th>Status</th><th>Target · IST</th></tr></thead>
              <tbody>{queue.cases.map(c=><tr key={c.id}>
                <td><button onClick={()=>setPanel(c.id)}>{c.title}</button><small>AT-{c.caseNumber} · {c.priority} {c.externalRef&&" · "+c.externalRef}</small></td>
                <td>{departmentById(c.department)?.name}<small>{c.workflow}</small></td>
                <td>{c.ownerId?queue.people[c.ownerId]:"Unassigned"}</td><td><span className={"at-status "+c.status}>{statusName(c.status)}</span></td>
                <td className={c.status!=="resolved"&&Date.parse(c.dueAt+"Z")<now?"at-late":""}>{format(c.dueAt)}
                  {c.followUpAt&&<small>Follow up {format(c.followUpAt)}</small>}</td>
              </tr>)}</tbody></table></div>}
            {(queue.count>queue.size||queue.page>1)&&<div className="at-row at-pager">
              {queue.page>1&&<Link href={url({page:String(queue.page-1)})}><ChevronLeft/>Previous</Link>}
              <span>Page {queue.page}</span>
              {queue.page*queue.size<queue.count&&<Link href={url({page:String(queue.page+1)})}>Next<ChevronRight/></Link>}
            </div>}
          </article>}
        </>}
      </div>
    </main>
    {panel==="new"&&<Panel title="New case" close={close}>
      <CaseCreateForm allowed={allowed} initial={team?.id||allowed[0]} onDone={()=>done("Case created. Find it in the team queue.")}/>
    </Panel>}
    {current&&<Panel title={"AT-"+current.caseNumber} close={close}>
      <h2>{current.title}</h2><p>{current.workflow} · {current.priority} priority</p>
      <p className="at-note">{current.description}</p>
      <p>Reference {current.externalRef||"—"} · Target {format(current.dueAt)} IST</p>
      {current.ownerId && current.ownerId!==actor&&!admin?<p>Assigned to {queue.people[current.ownerId]}. Only the owner or an administrator can edit this case.</p>:
      current.details?<Link href={url({department:current.department},true)}>Edit on department dashboard →</Link>:<CaseUpdateForm key={current.id+current.version} record={current} allowed={allowed} onDone={()=>done("Case updated.")}/>}
      <h2>Recent activity</h2>
      {current.events.map(e=><section className="at-line" key={e.id}><small>{format(e.createdAt)} IST · {queue.people[e.actorId]||"Staff"}</small>
        <p className="at-note">{e.action.replaceAll("_"," ")}</p></section>)}
    </Panel>}
  </div>;
}
