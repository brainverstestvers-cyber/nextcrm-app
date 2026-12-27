"use client";
import { useHydrated } from "@/hooks/use-hydrated";

import {useState,useEffect,useRef,type FormEvent} from "react";
import {CalendarDays,BarChart3,Kanban,LogOut,Plus,Clock3,CheckCircle2,ChevronRight,Search,X,Inbox,ChevronLeft,ArrowDownToLine} from "lucide-react";
import {desks,customFields,metrics,type Work,type WorkInput,workSchema} from "@/lib/astrotalk/desks";
import {priorities,departmentById} from "@/lib/astrotalk/departments";
import {Recruiting} from "./recruiting";
import { Analytics } from "./analytics";
import {DailyPlan} from "./daily-plan";
import {WorkflowAssistant} from "./workflow-assistant";
import {Customize} from "./customize";
import {SlidersHorizontal,Sparkles} from "lucide-react";
import {defaults,dueSoon,filters,orderWork,settingsSchema,type DeskSettings,type Preferences} from "@/lib/astrotalk/copilot";
import {deskSettings} from "@/actions/astrotalk/preferences";
import type {Candidate,Job} from "@/lib/astrotalk/recruitment";
import {readWork,saveWork} from "@/actions/astrotalk/desk";
import {signOutOperations} from "@/actions/astrotalk/auth";
import {leavePreview} from "./leave-preview";
import {Brand} from "./brand";
import "./studio.css";
import "./desk.css";
import "./copilot.css";

type Team=keyof typeof desks;
const ist=(s:string)=>new Date(s).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
const localDate=(s:string)=>new Date(Date.parse(s)+19800000).toISOString().slice(0,16);
function samples(id:Team,actor:string):Work[]{
  const d=desks[id],cfg=departmentById(id)!;
  const [ref,category,amount,titles]=d.example;
  const now=Date.now(),at=(hours:number)=>new Date(now+hours*3600000).toISOString();
  return [0,0,1,2,3].map((stage,i)=>({
    department:id,id:crypto.randomUUID(),version:1,caseNumber:4820+i,title:titles[i%3]+(i>2?(id==="people"?[" · Round 2"," · Campus"][i-3]:" · West"):""),
    workflow:cfg.workflows[Math.min(stage,2)],priority:i===0?"urgent":i===1?"high":"normal",
    owner:i===1?null:"You",ownerId:i===1?null:actor,createdAt:at(-[6,10,24,30,90][i]),dueAt:at([-2,14,48,42,-18][i]),
    resolvedAt:stage===3?at(-22):null,followUpAt:stage===3?null:at([-1,12,3,22][i]),
    description:d.checks[stage]||"Completed and verified.",externalRef:ref+"-"+(i+1),
    details:{amount:id==="people"?1:Math.min(amount+i*(amount>100?250:2),d.amount.includes("%")?100:1e9),stage,
      checks:d.checks.map((_,n)=>n<stage),category:i===0?category:d.options[i%d.options.length],
      extra:"",contact:i%2?"Meera":"Arjun"},history:["Demo record created"]
  }));
}
function saveExample(rows:Work[],v:WorkInput,actor:string){
 const before=rows.find(r=>r.id===v.id);
 const createdAt=before?.createdAt||new Date().toISOString();
 const ownerId=v.assignment==="claim"?actor:v.assignment==="release"?null:before?.ownerId||null;
 const closed=v.details.stage>=3;
 const row:Work={...v,ownerId,owner:ownerId?"You":null,id:v.id||crypto.randomUUID(),createdAt,
   caseNumber:before?.caseNumber||4820+rows.length,version:(v.version||0)+1,
   dueAt:new Date(Date.parse(createdAt)+({normal:72,high:24,urgent:4}[v.priority])*3600000).toISOString(),
   followUpAt:closed?null:v.followUpAt,resolvedAt:closed?before?.resolvedAt||new Date().toISOString():null,
   history:[v.description,...(before?.history||[])]};
 const result=[row,...rows.filter(r=>r.id!==row.id)];
 sessionStorage.setItem("work-"+v.department,JSON.stringify(result));
 return result;
}

const opening={board:0,schedule:1,assistant:3,analytics:5};
export function Desk({id,actor,email,demo=false,admin=false,manager=false,linkedin=false,studio=false,initial,settings=null}:{id:Team;actor:string;email:string;demo?:boolean;admin?:boolean;manager?:boolean;linkedin?:boolean;studio?:boolean;initial:Work[];settings?:DeskSettings|null}){
  const hydrated = useHydrated();
 const d=desks[id],hr=id==="people",cfg=departmentById(id)!;
 const [rows,setRows]=useState(initial);
 const [now,setNow]=useState(0);
 const [config,configure]=useState<DeskSettings|null>(demo?{personal:null,shared:null}:settings);
 const prefs=config?.personal??config?.shared??defaults(id);
 const previewKey="desk-settings:"+email+":"+id;
 const [view,show]=useState<number>(opening[prefs.view]),[search,find]=useState(""),[filter,setFilter]=useState<string>(prefs.filter);
 async function savePreferences(scope:keyof DeskSettings,value:Preferences|null){
   const saved=demo?settingsSchema(id).parse({...config,[scope]:value}):await deskSettings(id,scope,value);
   if(demo)sessionStorage.setItem(previewKey,JSON.stringify(saved));
   configure(saved);setFilter((saved.personal??saved.shared??defaults(id)).filter);find("");
 }
 const [error,setError]=useState(""),[busy,pending]=useState(false);
 const [item,edit]=useState<Work|undefined>(),[stage,move]=useState(0);
 const [revision,refreshForm]=useState(0);
 const modal=useRef<HTMLDialogElement>(null);
 const stages=[...d.stages,hr?"Not selected":id==="sales"?"Lost":"Cancelled"];
 useEffect(()=>{
   const clock = () => setNow(Date.now());
   const frame = requestAnimationFrame(() => {
     clock();
     if (demo) {
       const saved = sessionStorage.getItem("work-" + id);
       setRows(saved ? JSON.parse(saved) : samples(id, actor));
       const stored=sessionStorage.getItem(previewKey);
       if(stored){
         try {
           const next=settingsSchema(id).parse(JSON.parse(stored));
           const active=next.personal??next.shared??defaults(id);
           configure(next);show(opening[active.view]);setFilter(active.filter);
         } catch {sessionStorage.removeItem(previewKey)}
       }
     }
   });
   const timer = setInterval(clock, 60000);
   return () => { cancelAnimationFrame(frame); clearInterval(timer); };
 },[demo,id,actor,previewKey]);
 const stats=metrics(id,rows,now);
 const cards=[["Open",stats.open,"open"],["Overdue",stats.overdue,"late"],["Follow-ups due",stats.due,"due"],[d.metric,stats.value,"all"]];
 const matches=rows.filter(r=>{
   if(![r.title,r.externalRef,r.workflow,r.details.category,r.details.extra,r.details.contact,r.owner].join(" ").toLowerCase().includes(search.toLowerCase()))return false;
   switch(filter){
    case "mine":return r.ownerId===actor;
    case "unassigned":return !r.ownerId&&!r.resolvedAt;
    case "late":return !r.resolvedAt&&Date.parse(r.dueAt)<now;
    case "open":return !r.resolvedAt;
    case "soon":return dueSoon(r,now,prefs.hours);
    case "due":return !r.resolvedAt&&r.followUpAt&&Date.parse(r.followUpAt)<=now;
    default:return filter==="all"||r.details.category===filter;
   }
 }).sort((a,b)=>orderWork(a,b,prefs.sort));
 const visits=matches.filter(r=>r.followUpAt&&!r.resolvedAt).sort((a,b)=>Date.parse(a.followUpAt!)-Date.parse(b.followUpAt!));
 const locked=item?.ownerId&&item.ownerId!==actor&&!admin;
 const [draft,setDraft]=useState<{title:string;ref:string;note:string}>();
 const [workflow,setWorkflow]=useState<string>(prefs.workflow);
 const note=useRef<HTMLTextAreaElement>(null);
 function appendSuggestion(text:string) {
   const field=note.current;
   if(!field||field.value.includes(text))return false;
   const next=[field.value,text].filter(Boolean).join("\n\n");
   if(next.length>field.maxLength)return false;
   field.value=next;
   field.focus();
   field.setSelectionRange(next.length,next.length);
   return true;
 }
 function display(row?:Work, suggestion?:typeof draft){
   setWorkflow(row?.workflow??prefs.workflow);
   setDraft(suggestion);
   refreshForm(n=>n+1);setError("");edit(row);move(row?.details.stage||0);
   modal.current?.showModal();
 }
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault();if(busy||locked)return;
   const form=new FormData(e.currentTarget);
   const time=form.get("followUpAt");
   const input=workSchema.safeParse({...Object.fromEntries(form),id:item?.id,version:item?.version,department:id,
     followUpAt:time?new Date(time+"+05:30").toISOString():null,
     details:{stage,category:form.get("category"),amount:Number(form.get("amount")),extra:form.get("extra"),contact:form.get("contact"),checks:d.checks.map((_,i)=>form.has("check"+i))}});
   if(!input.success){setError(input.error.issues[0].message);return}
   pending(true);
   try{
     const next=demo?saveExample(rows,input.data,actor):await saveWork(input.data);
     setRows(next);modal.current?.close();setNow(Date.now());find("");setFilter("all");show(0);
   }catch{setError("Could not save. Reload to check ownership or other changes.")}
   finally{pending(false)}
 }
 function previewImport(list:Candidate[],job:Job){
  const newRows:Work[]=list.map((a,i)=>({id:crypto.randomUUID(),title:a.name+" · "+job.title,department:"people",workflow:"Hiring request",externalRef:job.code+"-"+(rows.length+i+1),priority:"normal",description:"Review the application and plan the next interview.",details:{category:"Other",amount:1,stage:0,extra:job.title,contact:"",checks:[false,false,false]},createdAt:new Date().toISOString(),followUpAt:null,owner:null,ownerId:null,resolvedAt:null,dueAt:new Date(Date.now()+72*3600000).toISOString(),version:1,caseNumber:4820+rows.length+i,history:["Application received"]}));
  const next=[...newRows,...rows];sessionStorage.setItem("work-people",JSON.stringify(next));setRows(next);return newRows.map(r=>r.id);
 }
 function exportMetrics(){
   const text=["Stage,Records",...stages.map((s,i)=>s+","+rows.filter(r=>r.details.stage===i).length),"On time,"+stats.onTime,"Average completion,"+stats.average].join("\r\n");
   const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([text],{type:"text/csv"}));link.download=id+"-performance.csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
 async function exit(){
   if(demo) await leavePreview();
   else await signOutOperations();
   window.location.replace(window.location.pathname)
 }
 const tile=(r:Work)=><button className={"work-card"+(prefs.compact?" compact":"")} key={r.id} onClick={()=>display(r)}>
   <span><small>{r.externalRef}</small><em className={r.priority}>{r.priority}</em></span>
   <b>{r.title}</b><small>{r.details.category} · {r.workflow}</small>
   {prefs.showAmount&&<small>{d.amount} · {r.details.amount.toLocaleString("en-IN")}</small>}
   {!prefs.compact&&<span><small>{r.ownerId===actor?"You":r.owner||"Unassigned"}</small><small>{r.details.checks.filter(Boolean).length}/3 checks</small></span>}
   {!r.resolvedAt&&<small className={Date.parse(r.dueAt)<now?"late":""}><Clock3/> {Date.parse(r.dueAt)<now?"Overdue":"Due"} · {ist(r.dueAt)}</small>}
   {r.followUpAt&&<small><CalendarDays/> {ist(r.followUpAt)}</small>}
 </button>;
 return <div className="studio desk"><aside>
   <Brand/><small>{demo?"DEMO · ":""}{d.name}</small>
   <nav>{[d.title,hr?"Interview calendar":"Follow-up schedule","Performance"].map((t,i)=>{
    const Icon=[Kanban,CalendarDays,BarChart3][i];
    return <button key={t} aria-current={view===i} onClick={()=>{show(i);setFilter(prefs.filter);find("")}}><Icon/>{t}</button>})}
   <button aria-current={view===5} onClick={()=>show(5)}><BarChart3/>Business analytics</button>
   {studio&&id==="astrologers"&&<a href="?view=studio"><CalendarDays/>Assigned consultations</a>}
   <button aria-current={view===3} onClick={()=>show(3)}><Sparkles/>Today & AI helper</button>
   <button aria-current={view===6} onClick={()=>show(6)}><SlidersHorizontal/>Customize</button>
   {hr&&<button aria-current={view===4} onClick={()=>show(4)}><Inbox/>Recruitment</button>}
   {!demo&&<a href={"?view=active&department="+id}><Inbox/> Team cases</a>}
   {admin&&<a href="?"><ChevronLeft/> Department selection</a>}
   {admin&&<a href="?view=admin"><CheckCircle2/> Admin panel</a>}
   {admin&&!demo&&<a href="?view=active"><Inbox/> All cases</a>}
   </nav>
   <p>{email}</p><button disabled={!hydrated} onClick={exit}><LogOut/> Sign out</button>
  </aside>
  <main>
   <header><div><small>{demo?"FICTIONAL DEMO DATA · ":""}{d.name.toUpperCase()} &nbsp; / &nbsp; IST</small><h1>{[d.title,hr?"Interview calendar":"Follow-up schedule","Team performance","Today & AI helper","Recruitment","Business analytics","Customize workspace"][view]}</h1></div>
    {view===2?<button className="primary" onClick={exportMetrics}><ArrowDownToLine/> Export report</button>:<button className="primary" onClick={()=>display()}><Plus/> {d.add}</button>}
   </header>
   {view!==5&&view!==6&&<section className="metrics">{cards.map(([title,n,f])=><article key={title}><button onClick={()=>{show(0);setFilter(String(f));find("")}}><small>{title}</small><strong>{n}</strong></button></article>)}</section>}
   {view===6&&<Customize id={id} settings={config} manage={admin||manager} demo={demo} save={savePreferences}/>}
   {view===5&&<Analytics admin={admin&&!demo} team={id} rows={rows} now={now} demo={demo} commercial={id==="sales"&&(demo||admin||manager)} open={display} follow={v=>display(undefined,v)}/>}
   {view<2&&<div className="filters"><Search/><input aria-label="Search records" placeholder={"Search by name or "+d.ref} value={search} onChange={e=>find(e.target.value)}/>
    <select aria-label="Filter records" value={filter} onChange={e=>setFilter(e.target.value)}>
     {Object.entries(filters).map(([value,label])=><option value={value} key={value}>{label}{value==="soon"?" · "+prefs.hours+"h":""}</option>)}
     <optgroup label={d.category}>{d.options.map(o=><option key={o}>{o}</option>)}</optgroup></select>
   </div>}
   {view===3&&now>0&&<DailyPlan id={id} rows={rows} now={now} demo={demo} preferences={prefs} open={display}/>}
   {hr&&view===4&&<Recruiting demo={demo} configured={linkedin} rows={rows} open={display} refresh={async()=>setRows(await readWork(id))} previewImport={previewImport}/>}
   {view===0&&<>
    <div className="board">{d.stages.map((s,i)=>{
     const list=matches.filter(r=>r.details.stage===i);
     return <section key={s}><h2>{s} <small>{list.length}</small></h2>{list.map(tile)}{!list.length&&<small>No records</small>}</section>
    })}</div>
    {!!matches.filter(r=>r.details.stage===4).length&&<details><summary>{stages[4]}</summary>{matches.filter(r=>r.details.stage===4).map(tile)}</details>}
   </>}
   {view===1&&<article><h2>{hr?"Interview and onboarding appointments":"Scheduled next actions"}</h2>
    {!visits.length&&<p>No appointments match these filters. Set the next action on a record to schedule it.</p>}
    {visits.map(r=><button className="line" key={r.id} onClick={()=>display(r)}><span>{ist(r.followUpAt!)}</span><span><b>{r.title}</b><small>{r.details.category} · {stages[r.details.stage]}</small></span><span>{r.details.contact||r.owner||"Unassigned"}</span><ChevronRight/></button>)}</article>}
   {view===2&&<div className="split"><article><h2>Current stage distribution</h2>
    {stages.map((s,i)=>{const count=rows.filter(r=>r.details.stage===i).length;return <div key={s}><div className="line">{s}<b>{count}</b></div><progress max={rows.length||1} value={count}/></div>})}</article>
    <article><h2>Delivery · all records</h2><p>{stats.completed} completed</p><p>{stats.average} average completion time</p><p>{stats.onTime} completed on time</p>
    <h2>Open workload</h2>{Array.from(new Set(rows.filter(r=>!r.resolvedAt).map(r=>r.ownerId))).map(owner=><div className="line" key={owner||"none"}>{rows.find(r=>r.ownerId===owner)?.owner||"Unassigned"}<b>{rows.filter(r=>!r.resolvedAt&&r.ownerId===owner).length}</b></div>)}</article></div>}
  </main>
  <dialog ref={modal} className="work-modal">
   <header><h2>{item?"Edit · "+item.externalRef:d.add}</h2><button aria-label="Close" onClick={()=>modal.current?.close()}><X/></button></header>
   {locked&&<p>Assigned to {item?.owner}. Only the owner or an administrator can edit.</p>}
   <form onSubmit={submit} key={revision}>
    <fieldset disabled={busy||!!locked}>
     <label>{hr?"Candidate name":"Title"}<input name="title" required minLength={5} maxLength={160} defaultValue={item?.title??draft?.title}/></label>
     <label>{d.ref}<input name="externalRef" required minLength={2} maxLength={120} defaultValue={item?.externalRef??draft?.ref}/></label>
     <label>{d.category}<select name="category" defaultValue={item?.details.category}>{d.options.map(o=><option key={o}>{o}</option>)}</select></label>
     <label>{d.amount}<input required name="amount" type="number" min="0" step={d.amount.includes("₹")?".01":"1"} defaultValue={item?.details.amount??(hr?1:0)}/></label>
     <label>Workflow<select name="workflow" value={workflow} onChange={e=>setWorkflow(e.target.value)}>{cfg.workflows.map(w=><option key={w}>{w}</option>)}</select></label>
     <label>Stage<select aria-label="Stage" value={stage} onChange={e=>move(Number(e.target.value))}>{stages.map((s,i)=><option value={i} key={s}>{s}</option>)}</select></label>
     <label>Owner<select name="assignment" defaultValue={item?"keep":"claim"}>{item&&<option value="keep">{item.owner||"Unassigned"}</option>}<option value="claim">Assign to me</option><option value="release">Unassigned</option></select></label>
     <label>Priority<select name="priority" defaultValue={item?.priority??prefs.priority}>{priorities.map((p,i)=><option key={p} value={p}>{p} · {[72,24,4][i]} h</option>)}</select></label>
     <label>{customFields[id][0]}<input name="contact" defaultValue={item?.details.contact} maxLength={120}/></label>
     <label>{hr&&stage===1?"Interview":"Next action"} · IST<input type="datetime-local" name="followUpAt" defaultValue={item?.followUpAt?localDate(item.followUpAt):""}/></label>
     <label className="wide">{customFields[id][1]}<input name="extra" maxLength={140} defaultValue={item?.details.extra}/></label>
     {!locked&&stage<3&&<WorkflowAssistant key={workflow+stage} team={id} workflow={workflow} stage={stage} demo={demo} preferences={prefs} append={appendSuggestion}/>}
     <label className="wide">Next step or outcome<textarea ref={note} name="description" required minLength={10} maxLength={2000} defaultValue={item?.description??draft?.note} rows={3}/></label>
     <div className="wide checks"><b>Completion checks</b>
      {d.checks.map((s,i)=><label key={s}><input type="checkbox" name={"check"+i} defaultChecked={item?.details.checks[i]}/>{s}</label>)}</div>
     {error&&<p className="wide" role="alert">{error}</p>}
     {!locked&&<button className="wide primary" type="submit"><CheckCircle2/>{busy?"Saving…":"Save changes"}</button>}
     {item&&<div className="wide"><h2>Recent activity</h2>{item.history.map((h,i)=><p key={i}>{h}</p>)}</div>}
    </fieldset>
   </form>
  </dialog>
 </div>
}
