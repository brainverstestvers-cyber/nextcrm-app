"use client";
import {useState} from "react";
import {type Work,desks,metrics} from "@/lib/astrotalk/desks";
import {plan,playbooks} from "@/lib/astrotalk/briefing";
import {teamBrief} from "@/actions/astrotalk/assistant";
import {Sparkles} from "lucide-react";

function calendar(row:Work){
 if(!row.followUpAt)return;
 const time=(n:number)=>new Date(n).toISOString().replace(/[:-]|\.000/g,"");
 const start=Date.parse(row.followUpAt);
 const text=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Astrotalk//CRM//EN","BEGIN:VEVENT","UID:"+row.id+"@astrotalk.test","DTSTAMP:"+time(Date.now()),"DTSTART:"+time(start),"DTEND:"+time(start+1800000),"SUMMARY:Astrotalk follow-up AT-"+row.caseNumber,"END:VEVENT","END:VCALENDAR"].join("\r\n");
 const a=document.createElement("a");a.download="AT-"+row.caseNumber+".ics";a.href=URL.createObjectURL(new Blob([text],{type:"text/calendar"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
export function DailyPlan({id,rows,now,demo,open}:{id:keyof typeof desks;rows:Work[];now:number;demo:boolean;open:(row:Work)=>void}){
 const [mode,select]=useState("Daily plan"),[answer,set]=useState(""),[busy,wait]=useState(false);
 const items=plan(id,rows,now);
 const stats=metrics(id,rows,now);
 const flags=new Map<string,number>();
 items.forEach(i=>i.flags.forEach(f=>flags.set(f,(flags.get(f)||0)+1)));
 const risk=Array.from(flags).sort((a,b)=>b[1]-a[1]);
 const brief=mode==="Bottlenecks"?risk.map(([name,count])=>name+" · "+count).join("\n")||"No exceptions flagged.":
  (mode==="Handover"?stats.open+" open · "+stats.overdue+" overdue · "+stats.due+" follow-ups due\n":"")+
  (items.slice(0,5).map((x,i)=>(i+1)+". AT-"+x.row.caseNumber+" · "+x.next+" · "+(x.row.owner||"Needs owner")).join("\n")||"Queue clear.");
 async function advise(){
  wait(true);set("");
  try{const content=await teamBrief(id,mode);set(content||"No AI provider configured. The local work plan above remains available.")}
  catch{set("AI helper unavailable. Review the local work plan above.")}
  finally{wait(false)}
 }
 return <div className="daily"><article><header><h2>{playbooks[id][0]}</h2><select aria-label="Brief type" value={mode} onChange={e=>{select(e.target.value);set("")}}>{["Daily plan","Handover","Bottlenecks"].map(x=><option key={x}>{x}</option>)}</select></header>
  <p className="brief">{brief}</p>
  <div className="filters"><button onClick={()=>navigator.clipboard.writeText(brief)}>Copy brief</button>
   {!demo&&<button className="primary" disabled={busy} onClick={advise}><Sparkles/>{busy?"Preparing…":"Ask AI for next steps"}</button>}</div>
  <small>{demo?"Local plan using fictional cases. AI calls are disabled in the demo.":"The optional AI helper receives department totals and workflow instructions only. Review its suggestions before taking action."}</small>
  {answer&&<p className="brief" role="status">{answer}</p>}</article>
  <article><h2>Next actions</h2><p>Ordered by urgency, missed targets and missing information.</p>
   {items.map(({row,flags,next,guide})=><div className="line" key={row.id}>
     <span><b>{row.title}</b><small>{flags.join(" · ")||"On track"}</small></span><span>{next}<small>{guide}</small></span>
     {row.followUpAt&&<button onClick={()=>calendar(row)}>Calendar file</button>}<button onClick={()=>open(row)}>Review</button>
    </div>)}
  </article></div>
}
