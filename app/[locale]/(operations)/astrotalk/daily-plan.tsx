"use client";
import {useState} from "react";
import type {Work} from "@/lib/astrotalk/desks";
import {departmentById} from "@/lib/astrotalk/departments";
import {briefingData,departmentTools,dueSoon,languages,localBrief,modes,type Preferences,type Team} from "@/lib/astrotalk/copilot";
import {plan,playbooks} from "@/lib/astrotalk/briefing";
import {teamBrief} from "@/actions/astrotalk/assistant";
import {Copy, Sparkles, CalendarDays} from "lucide-react";

function calendar(row:Work){
 if(!row.followUpAt)return;
 const time=(n:number)=>new Date(n).toISOString().replace(/[:-]|\.000/g,"");
 const start=Date.parse(row.followUpAt);
 const text=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Astrotalk//CRM//EN","BEGIN:VEVENT","UID:"+row.id+"@astrotalk.test","DTSTAMP:"+time(Date.now()),"DTSTART:"+time(start),"DTEND:"+time(start+1800000),"SUMMARY:Astrotalk follow-up AT-"+row.caseNumber,"END:VEVENT","END:VCALENDAR"].join("\r\n");
 const a=document.createElement("a");a.download="AT-"+row.caseNumber+".ics";a.href=URL.createObjectURL(new Blob([text],{type:"text/calendar"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
type Props = {
 id:Team; rows:Work[]; now:number; demo:boolean; preferences:Preferences;
 open:(row:Work)=>void;
};

export function DailyPlan({id,rows,now,demo,preferences,open}:Props) {
 const [mode,select]=useState(preferences.mode);
 const [language,setLanguage]=useState(preferences.language);
 const [workflow,scope]=useState("");
 const [focus,filter]=useState("All open");
 const [draft,edit]=useState<string|null>(null);
 const [answer,setAnswer]=useState("");
 const [message,notify]=useState("");
 const [busy,wait]=useState(false);
 const {hours}=preferences;
 const tool=departmentTools[id];
 const data=briefingData(id,rows,now,hours,workflow||undefined);
 const local=localBrief(id,data,mode);
 const items=plan(id,rows.filter(r=>r.department===id&&(!workflow||r.workflow===workflow)),now);
 const groups=[
   {title:"All open",count:data.open,match:()=>true},
   {title:"Overdue",count:data.overdue,match:(r:Work)=>Date.parse(r.dueAt)<now},
   {title:"Due in "+hours+"h",count:data.soon,match:(r:Work)=>dueSoon(r,now,hours)},
   {title:"Unassigned",count:data.unassigned,match:(r:Work)=>!r.ownerId},
   {title:"Urgent",count:data.urgent,match:(r:Work)=>r.priority==="urgent"},
 ];
 const visible=items.filter(x=>groups.find(g=>g.title===focus)?.match(x.row));
 function clear(){edit(null);setAnswer("");notify("")}
 async function advise(){
   if(draft!==null&&!window.confirm("Replace your edited draft with a new suggestion?"))return;
   clear();wait(true);
   try {
     const result=await teamBrief(id,{mode,language,hours,workflow:workflow||undefined});
     if(result)setAnswer(result);
     else notify("AI is not configured. The local brief is still available.");
   } catch {notify("AI is unavailable. Check your access or use the local brief.")}
   finally {wait(false)}
 }
 const content=draft??(answer||local);
 async function copy(){
   try {await navigator.clipboard.writeText(content);notify("Copied.")}
   catch {notify("Clipboard unavailable. Select the text to copy it.")}
 }
 return <div className="daily">
   <div className="advisor">
     <article>
       <header><h2><Sparkles/> {playbooks[id][0]}</h2>
         <em>{answer?"AI suggestion":mode==="Draft"?"Local template":"Local analysis"}</em>
       </header>
       <div className="assistant-controls">
         <label>Brief type<select disabled={busy} value={mode} onChange={e=>{select(e.target.value as Preferences["mode"]);clear()}}>
           {modes.map(m=><option value={m} key={m}>{m==="Specialist"?tool.title:m==="Draft"?"Message draft":m}</option>)}
         </select></label>
         <label>Workflow<select disabled={busy} value={workflow} onChange={e=>{scope(e.target.value);filter("All open");clear()}}>
           <option value="">All workflows</option>
           {departmentById(id)!.workflows.map(w=><option key={w}>{w}</option>)}
         </select></label>
         {!demo&&<label>AI language<select disabled={busy} value={language} onChange={e=>{setLanguage(e.target.value as Preferences["language"]);clear()}}>
           {languages.map(l=><option key={l}>{l}</option>)}
         </select></label>}
       </div>
       {mode==="Draft"?<textarea className="brief" aria-label="Message draft" value={content} disabled={busy}
         onChange={e=>{notify("");edit(e.target.value)}} rows={5}/>:
         <p className="brief">{content}</p>}
       <div className="actions">
         {!demo&&<button className="primary" disabled={busy} onClick={advise}><Sparkles/>{busy?"Preparing…":answer?"Regenerate":"Generate with AI"}</button>}
         <button onClick={copy}><Copy/>{mode==="Draft"?"Copy draft":"Copy brief"}</button>
         {answer&&<button disabled={busy} onClick={clear}>Show local version</button>}
       </div>
       <small>{demo?"Demo uses local analysis and templates. No model requests are made.":"AI receives workflow instructions and counts only. Review before use. Nothing is sent to customers."}</small>
       <div role="status">{message}</div>
     </article>
     <article>
       <header><h2>Work by stage</h2><em>{data.open} open</em></header>
       {data.stages.map(s=><div className="stage-meter" key={s.name}>
         <div>{s.name}<b>{s.count}</b></div><progress aria-label={s.name} max={data.open||1} value={s.count}/>
       </div>)}
       <h3>Outstanding checks</h3>
       {data.remaining.map(s=><div className="pending-check" key={s.name}><span>{s.name}</span><b>{s.count}</b></div>)}
     </article>
   </div>
   <article>
     <header><h2>Next actions</h2><small>Ranked by urgency, deadlines and missing information</small></header>
     <div className="switches">
       {groups.map(g=><button key={g.title} aria-pressed={focus===g.title} onClick={()=>filter(g.title)}>{g.title} · {g.count}</button>)}
     </div>
     {!visible.length&&<p>No open records match this selection.</p>}
     {visible.map(({row,flags,next,guide})=><div className="line" key={row.id}>
       <span><b>{row.title}</b><small>AT-{row.caseNumber} · {row.owner||"Unassigned"}</small><small className={flags.length?"late":""}>{flags.join(" · ")||"On track"}</small></span>
       <span>{next}<small>{guide}</small></span>
       {row.followUpAt&&<button onClick={()=>calendar(row)}><CalendarDays/> Calendar file</button>}
       <button onClick={()=>open(row)}>Review</button>
     </div>)}
   </article>
 </div>;
}
