"use client";
import { useHydrated } from "@/hooks/use-hydrated";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, ChartColumn, Users, LayoutDashboard, Sparkles, Package, Search, Plus, LogOut, X, Clock3, ArrowUpRight } from "lucide-react";
import { type Book, commands, payout, steps, shifts, validateChange } from "@/lib/astrotalk/consultations";
import { sample,simulate } from "@/lib/astrotalk/sample";
import {leavePreview} from "./leave-preview";
import { saveConsultation } from "@/actions/astrotalk/consultations";
import { Brand } from "./brand";
import "./studio.css";

const nav=["Overview","Clients","Astrologers","Consultations","Remedies","Analytics"];
const icons=[LayoutDashboard,Users,Sparkles,CalendarDays,Package,ChartColumn];
const money=(amount:number)=>amount.toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2});
function date(s:string){return new Date(s).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}
function total<T>(items:T[],fn:(x:T)=>number){return items.reduce((a,b)=>a+Number(fn(b)),0)}
type Tab={type:string;id?:string};
export function Studio({initial,admin=true,section=0}:{initial?:Book;admin?:boolean;section?:number}){
  const hydrated = useHydrated();
 const demo=!initial;
 const [book,setBook]=useState(initial);
 const [tab,setTab]=useState(section),[filter,setFilter]=useState(""),[modal,open]=useState<Tab|null>(null);
 const [range,setRange]=useState(30),[day,setDay]=useState(""),[status,setStatus]=useState(""),[source,setSource]=useState(""),[category,setCategory]=useState("");
 const [busy,pending]=useState(false),[error,report]=useState("");
 useEffect(()=>{if(demo)setBook(JSON.parse(sessionStorage.getItem("astro-samples")||"null")||sample())},[demo]);
 if(!book)return <main className="studio">Opening workspace…</main>;
 const {profiles,experts,sessions,orders}=book;
 const profile=(id:string)=>profiles.find(p=>p.id===id);
 const expert=(id:string)=>experts.find(a=>a.id===id);
 const selected=sessions.find(s=>s.id===modal?.id),order=orders.find(o=>o.id===modal?.id);
 const chart=profile(selected?.profileId||modal?.id||"");
 const matches=(...fields:unknown[])=>fields.join(" ").toLowerCase().includes(filter.toLowerCase());
 const recent=sessions.filter(s=>Date.parse(s.startsAt)>=Date.now()-range*86400000&&(!source||s.source===source)&&(!category||s.category===category));
 const done=recent.filter(s=>s.status==="Completed");
 const revenue=total(done,s=>s.fee),paid=total(done,payout);
 const schedule=sessions.filter(s=>(tab!==0||["Scheduled","In progress"].includes(s.status))&&(!status||s.status===status)&&(!day||new Date(s.startsAt).toLocaleDateString("sv-SE")===day)&&matches(profile(s.profileId)?.name,expert(s.astrologerId)?.name,s.category,s.source)).sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
 function go(i:number){setTab(i);setFilter("");setDay("");setStatus("");setSource("");setCategory("");report("")}
 function show(type:string,id?:string){open({type,id});report("")}
 async function save(input:unknown){
   if(busy||!book)return;
   report("");
   const parsed=commands.safeParse(input);
   if(!parsed.success){const issue=parsed.error.issues[0];report(issue.path.join(" ")+" — "+issue.message);return}
   try{
     validateChange(book,parsed.data);pending(true);
     setBook(demo?simulate(book,parsed.data):await saveConsultation(parsed.data));open(null);
   }catch(e){report(demo&&e instanceof Error?e.message:"Unable to save. Check the fields, permissions and time slot.")}
   finally{pending(false)}
 }
 function submit(event:FormEvent<HTMLFormElement>){
   event.preventDefault();
   const data=Object.fromEntries(new FormData(event.currentTarget)) as Record<string,string|null>;
   for(const k of ["contactId","userId","latitude","longitude","nextDashaChangeDate","tob","followUpDate"])if(!data[k])data[k]=null;
   if(data.startsAt)data.startsAt=new Date(data.startsAt).toISOString();
   const action=modal?.type;
   void save({action,id:modal?.id,data,...data,kind:order?"remedy":"consultation"});
 }
 function field(name:string,label:string,type="text",value="",required=true){
   return <label>{label}<input name={name} type={type} required={required} defaultValue={value} step={type==="number"?"any":undefined}/></label>;
 }
 function select(name:string,label:string,values:string[],value?:string){
   return <label>{label}<select name={name} defaultValue={value}>{values.map(x=><option key={x}>{x}</option>)}</select></label>;
 }
 function bill(id:string,invoiced?:string|null){
   return invoiced?<small>Draft linked · {invoiced.slice(0,8)}</small>:admin?<button type="button" onClick={()=>show("invoice",id)}>Create GST draft</button>:null;
 }
 const stats=[["Consultations",recent.length,"All bookings"],["Completed",done.length,recent.length?Math.round(done.length*100/recent.length)+"% completion":"No bookings"],["Session revenue",money(revenue),"Completed sessions"],["Astrologer payouts",money(paid),"Commission earned"]];
 return <div className="studio">
  <aside><Brand/><small>{demo?"Demo workspace":"Consultation desk"}</small>
   <nav>{nav.map((label,i)=>{const Icon=icons[i];return (!admin&&![2,3].includes(i))?null:<button key={label} aria-current={tab===i} onClick={()=>go(i)}><Icon/>{label}</button>})}</nav>
   <a href="?">← {admin?"Department selection":"My workspace"}</a>
   {demo?<><p>Fictional records only. Changes last until you sign out.</p><button disabled={!hydrated} onClick={async()=>{await leavePreview();location.replace(location.pathname)}}><LogOut/>Sign out</button></>:<a href="?view=active">← Department queue</a>}
  </aside>
  <main><header><div><small>ASTROTALK &nbsp; / &nbsp; {demo?"DEMO":"OPERATIONS"}</small><h1>{tab===0?"Workspace overview":nav[tab]}</h1></div>
   {admin&&<button className="primary" onClick={()=>show(tab===1?"profile":tab===2?"expert":tab===4?"remedy":"book")}><Plus/>{tab===1?"Add birth chart":tab===2?"Add astrologer":tab===4?"New remedy":"Book consultation"}</button>}</header>
   {!modal&&error&&<p role="alert">{error}</p>}
   {(tab===0||tab===5)&&<>
    <div className="filters">{[7,30,90,365].map(n=><button key={n} aria-current={range===n} onClick={()=>setRange(n)}>{n} days</button>)}
     <select aria-label="Source" value={source} onChange={e=>setSource(e.target.value)}><option value="">All sources</option>{Array.from(new Set(sessions.map(s=>s.source))).map(x=><option key={x}>{x}</option>)}</select>
     <select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{Array.from(new Set(sessions.map(s=>s.category))).map(x=><option key={x}>{x}</option>)}</select>
    </div>
    <div className="metrics">{stats.map(([label,n,hint])=><article key={label}><small>{label}</small><strong>{n}</strong><small>{hint}</small></article>)}</div>
   </>}
   {[1,2,3,4].includes(tab)&&<div className="filters"><Search/><input aria-label="Search" placeholder={tab===2?"Search specialty, name or language":"Search "+nav[tab].toLowerCase()} value={filter} onChange={e=>setFilter(e.target.value)}/>
   {tab===3&&<input type="date" aria-label="Calendar date" value={day} onChange={e=>setDay(e.target.value)}/>}
   {[2,3].includes(tab)&&<select aria-label="Status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{(tab===2?shifts:["Scheduled","In progress","Completed","Cancelled"]).map(v=><option key={v}>{v}</option>)}</select>}</div>}
   {(tab===0||tab===3)&&<div className={tab===0?"split":""}><article><header><h2>{tab===0?"Upcoming consultations":"Schedule"}</h2>{!tab&&<button onClick={()=>go(3)}>View all <ArrowUpRight/></button>}</header>
    {!schedule.length&&<p>No matching consultations.</p>}
    {schedule.slice(0,tab?undefined:6).map(s=><button className="line" key={s.id} onClick={()=>show("session",s.id)}>
     <span className="avatar">{profile(s.profileId)?.name.charAt(0)}</span><span><b>{profile(s.profileId)?.name}</b><small>{s.category} · {s.mode}</small></span>
     <span>{expert(s.astrologerId)?.name}<small><Clock3/> {date(s.startsAt)}</small></span><em data-tone={s.status}>{s.status}</em></button>)}
   </article>{!tab&&<article><header><h2>On shift</h2><button onClick={()=>go(2)}>Directory <ArrowUpRight/></button></header>
    {experts.map(a=><div key={a.id} className="line"><span><b>{a.name}</b><small>{a.specialty}</small></span><em data-tone={a.shift}>{a.shift}</em></div>)}
    <button onClick={()=>go(4)}>Open remedies · {orders.filter(o=>o.status!=="Completed").length} <ArrowUpRight/></button></article>}</div>}
   {tab===1&&<article><h2>Clients · Kundali & birth charts</h2>{profiles.filter(p=>matches(p.name,p.place,p.rashi)).map(p=>{
     const visits=sessions.filter(s=>s.status==="Completed"&&profile(s.profileId)?.contactId===p.contactId);
     return <button className="line" key={p.id} onClick={()=>show("chart",p.id)}><span><b>{p.name}</b><small>{p.relationship} {p.isPrimary?"· Primary":""}</small></span><span>{p.place}<small>{p.dob} · {p.tob||"Unknown time"}</small></span><span>{money(total(visits,v=>v.fee))}<small>{visits.length} visits</small></span></button>})}</article>}
   {tab===2&&<article><h2>Astrologer directory</h2>{experts.filter(a=>matches(a.name,a.specialty,a.languages)&&(!status||a.shift===status)).map(a=><div className="line" key={a.id}><span><b>{a.name}</b><small>{a.specialty} · {a.languages}</small></span><span>{money(total(sessions.filter(s=>s.astrologerId===a.id),payout))}<small>{a.commission}% · Total payout</small></span>
    <select aria-label={a.name+" availability"} disabled={busy} value={a.shift} onChange={e=>save({action:"shift",id:a.id,shift:e.target.value})}>{shifts.map(x=><option key={x}>{x}</option>)}</select></div>)}</article>}
   {tab===4&&<div className="board">{steps.map(step=><section key={step} onDragOver={e=>e.preventDefault()} onDrop={e=>{const item=orders.find(x=>x.id===e.dataTransfer.getData("text/plain"));if(item)void save({...item,action:"move",status:step})}}><h2>{step}</h2>
    {orders.filter(o=>o.status===step&&matches(o.title,o.pandit,o.tracking)).map(o=><article key={o.id} draggable onDragStart={e=>e.dataTransfer.setData("text/plain",o.id)}><b>{o.title}</b><p>{profile(sessions.find(s=>s.id===o.sessionId)?.profileId||"")?.name}</p><p>{money(o.fee)}</p><button onClick={()=>show("move",o.id)}>Update order</button>{bill(o.id,o.invoiceId)}</article>)}</section>)}</div>}
   {tab===5&&<><div className="split"><article><h2>Revenue by category</h2>
     {Array.from(new Set(done.map(s=>s.category))).map(c=>{
       const amount=total(done.filter(s=>s.category===c),s=>s.fee);
       return <div key={c}><div className="line">{c}<b>{money(amount)}</b></div><progress max={revenue||1} value={amount}/></div>
     })}<p>After astrologer payouts · {money(revenue-paid)}</p>
    </article><article><h2>Source conversion</h2>{Array.from(new Set(recent.map(s=>s.source))).map(c=><div key={c} className="line">{c}<b>{done.filter(s=>s.source===c).length} / {recent.filter(s=>s.source===c).length} completed</b></div>)}
     <button onClick={()=>{
       const csv=[["Start","Source","Category","Fee","Payout"],...done.map(s=>[s.startsAt,s.source,s.category,s.fee,payout(s)])].map(r=>r.map(v=>'"'+String(v).replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"').join(",")).join("\r\n");
       const a=document.createElement("a");a.download="consultations.csv";a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
     }}>Export completed sessions ↓</button></article></div>
     <article><h2>Follow-ups</h2>{sessions.filter(s=>s.followUpDate).map(s=><div className="line" key={s.id}>{profile(s.profileId)?.name}<b>{s.followUpDate}</b></div>)}</article></>}
  </main>
  {modal&&<div className="veil" onKeyDown={e=>{if(e.key==="Escape")open(null)}}><section role="dialog" aria-modal="true">
   <header><h2>{({profile:"Birth details",chart:"Kundali & birth chart",expert:"Add astrologer",book:"Book consultation",session:"Consultation",remedy:"Create remedy",move:"Fulfillment",invoice:"GST invoice draft"} as Record<string,string>)[modal.type]}</h2><button aria-label="Close" onClick={()=>open(null)}><X/></button></header>
   {chart&&<article><h2>{chart.name}</h2><p>{chart.dob} · {chart.tob||"Unknown time"} ({chart.accuracy}) · {chart.place}</p><p>{chart.timezone} · {chart.latitude} {chart.longitude}</p>
     <p>Lagna {chart.lagna||"—"} · Rashi {chart.rashi||"—"} · Nakshatra {chart.nakshatra||"—"}</p><p>Dasha {chart.dasha||"—"} · Doshas {chart.doshas||"—"}</p>
     {modal.type==="chart"&&!chart.isPrimary&&<button onClick={()=>save({action:"primary",id:chart.id})}>Set primary</button>}</article>}
   <form onSubmit={submit}>
    {modal.type==="profile"&&<>
     <label>Family<select name="contactId"><option value="">New client</option>{profiles.filter(p=>p.isPrimary).map(p=><option key={p.id} value={p.contactId!}>{p.name}</option>)}</select></label>
     {field("name","Full name")}{field("relationship","Relationship","text","Self")}{field("dob","Date of birth","date")}{field("tob","Birth time","time","",false)}{select("accuracy","Time accuracy",["Exact","Approximate","Unknown"])}{field("place","Birthplace")}{field("timezone","Time zone","text","Asia/Kolkata")}
     {["latitude","longitude","lagna","rashi","nakshatra","dasha","doshas","nextDashaChangeDate"].map((k,i)=><div key={k}>{field(k,k==="nextDashaChangeDate"?"Next dasha change":k[0].toUpperCase()+k.slice(1),i<2?"number":i===7?"date":"text","",false)}</div>)}
    </>}
    {modal.type==="expert"&&<>{field("name","Full name")}{field("specialty","Specialization")}{field("languages","Languages")}{field("commission","Commission %","number","40")}{select("shift","Shift",shifts.slice())}{!demo&&field("userId","Staff UUID","text","",false)}</>}
    {modal.type==="book"&&<>
      <label>Birth chart<select required name="profileId">{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label>Astrologer<select required name="astrologerId">{experts.map(a=><option key={a.id} value={a.id}>{a.name} · {a.shift}</option>)}</select></label>
      {field("startsAt","Appointment · local time","datetime-local")}{field("category","Topic")}{select("mode","Channel",["Video","Call","Chat","In person"])}{select("source","Source",["App","Web","Referral","Campaign"])}{field("fee","Fee in INR","number")}
    </>}
    {modal.type==="session"&&selected&&<>
      <p>{date(selected.startsAt)} · {selected.category} · {money(selected.fee)}</p>
      {["Completed","Cancelled"].includes(selected.status)?<><p>{selected.summary}</p><p>{selected.recommendations}</p>{selected.status==="Completed"&&bill(selected.id,selected.invoiceId)}</>:<>
      {select("status","Update status",["In progress","Completed","Cancelled"])}
      <label>Prediction summary<textarea name="summary" defaultValue={selected.summary||""}/></label><label>Remedies recommended<textarea name="recommendations" defaultValue={selected.recommendations||""}/></label>{field("followUpDate","Follow-up","date",selected.followUpDate||"",false)}</>}
    </>}
    {modal.type==="remedy"&&<><label>Completed session<select name="sessionId" required>{sessions.filter(s=>s.status==="Completed").map(s=><option key={s.id} value={s.id}>{profile(s.profileId)?.name} · {date(s.startsAt)}</option>)}</select></label>{field("title","Remedy or puja")}{field("fee","Price in INR","number")}{field("cost","Cost in INR","number")}</>}
    {modal.type==="move"&&select("status","Stage",steps.slice(),order?.status)}
    {["remedy","move"].includes(modal.type)&&<>{field("pandit","Assigned pandit","text",order?.pandit||"",false)}{field("sankalp","Sankalp","text",order?.sankalp||"",false)}{field("tracking","Courier reference","text",order?.tracking||"",false)}</>}
    {modal.type==="invoice"&&<><p>Subtotal · {money(order?.fee??selected?.fee??0)}. Confirm the applicable rate before issuing.</p>{field("rate","GST %","number")}</>}
    {error&&<p role="alert">{error}</p>}
    {modal.type!=="chart"&&!(modal.type==="session"&&["Completed","Cancelled"].includes(selected?.status||""))&&<button disabled={busy} className="primary">{busy?"Saving…":"Save"}</button>}
   </form>
  </section></div>}
 </div>
}
