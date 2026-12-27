"use client";
import {useState,useEffect,type FormEvent} from "react";
import {FileText,Upload,ExternalLink} from "lucide-react";
import {type Recruitment,type Candidate,type Job,parseApplicants,candidateSchema,vacancySchema} from "@/lib/astrotalk/recruitment";
import {hiringList,importApplicants,createVacancy,setVacancy,signedResume} from "@/actions/astrotalk/recruitment";
import type {Work} from "@/lib/astrotalk/desks";

export function Recruiting({demo,rows,refresh,open,previewImport,configured}:{
 demo:boolean;rows:Work[];refresh:()=>Promise<void>;open:(r:Work)=>void;
 previewImport:(list:Candidate[],job:Job)=>string[];configured:boolean
}){
 const [data,set]=useState<Recruitment>({jobs:[],applicants:[]});
 const [code,choose]=useState(""),[busy,wait]=useState(false),[notice,tell]=useState(""),[filter,search]=useState("");
 const [batch,stage]=useState<Candidate[]>([]),[issues,show]=useState<string[]>([]);
 const job=data.jobs.find(j=>j.code===code);
 const applicants=data.applicants.filter(a=>a.jobId===job?.id);
 const [files,stash]=useState<Record<string,File>>({});
 function update(next:Recruitment){
  if(demo)sessionStorage.setItem("demo-hiring",JSON.stringify(next));
  set(next);
 }
 useEffect(()=>{
   async function start(){
     const next:Recruitment=demo?JSON.parse(sessionStorage.getItem("demo-hiring")||"null")||{
       jobs:[{id:"sample",code:"AT-HR-101",title:"Support executive",openings:3,requirements:"Hindi, English, customer care",active:true}],applicants:[]
     }:await hiringList();
     set(next);choose(next.jobs[0]?.code||"")
   }
   start().catch(()=>tell("Hiring could not load. Check the Supabase server key and HR access."));
 },[demo]);
 async function task(fn:()=>Promise<void>){
  wait(true);tell("");
  try{await fn()}catch(e){tell((e instanceof Error&&e.message.startsWith("Please"))?e.message:"Could not complete this action. Check the job, file format and access, then retry.")}
  finally{wait(false)}
 }
 function addJob(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=e.currentTarget;
  void task(async()=>{
   const parsed=vacancySchema.safeParse(Object.fromEntries(new FormData(form)));
   if(!parsed.success||data.jobs.some(j=>j.code===parsed.data.code))throw Error("Please use a unique job code and include the job requirements.");
   const job=parsed.data;
   if(demo)update({...data,jobs:[{...job,id:crypto.randomUUID(),active:true},...data.jobs]});
   else{await createVacancy(job);update(await hiringList())}
   choose(job.code);stage([]);form.reset();tell("Vacancy created. Use this code as the LinkedIn external job ID.");
  })
 }
 async function parse(file:File){
   stage([]);show([]);
   if(!file||file.size>5000000)throw Error("Please select a CSV or XLSX file under 5 MB.");
   let lines:string[][]=[];
   if(file.name.toLowerCase().endsWith(".xlsx")){
     const {Workbook}=await import("exceljs");const book=new Workbook();
     await book.xlsx.load(await file.arrayBuffer());
     book.worksheets[0].eachRow(row=>{
       if(lines.length>=10001||row.cellCount>300)throw Error("Please split large exports into smaller files.");
       const line:string[]=[];
       row.eachCell({includeEmpty:true},cell=>line.push(cell.value instanceof Date?cell.value.toISOString():cell.hyperlink||cell.text));
       lines.push(line);
     })
   }else{
     const csv=(await import("papaparse")).default;
     lines=csv.parse<string[]>(await file.text(),{skipEmptyLines:true}).data;
   }
   const {valid,errors}=parseApplicants(lines,new Date().toISOString());
   const existing=new Set(applicants.map(a=>a.email));
   const unique=valid.filter(a=>!existing.has(a.email));
   stage(unique);show(errors);
   tell(unique.length+" ready for review · "+(valid.length-unique.length)+" already on this job · "+errors.length+" skipped");
 }
 async function accept(list:Candidate[]){
   if(!job?.active||!list.length)return;
   if(demo){
    const unique=list.filter(a=>!applicants.some(p=>p.email===a.email));
    const ids=previewImport(unique,job);
    update({...data,applicants:[...unique.map((a,i)=>({...a,id:crypto.randomUUID(),caseId:ids[i],jobId:job.id,stage:0,resumeName:null})),...data.applicants]});
    tell(unique.length+" demo applications added to the pipeline.")
   }else{
    let count=0;
    for(let i=0;i<list.length;i+=250)count+=(await importApplicants(code,list.slice(i,i+250))).created;
    update(await hiringList());await refresh();
    tell(count+" new applications saved · "+(list.length-count)+" already present.");
   }
   stage([]);show([]);
 }
 async function upload(id:string,file:File){
   if(!file||file.size>5242880||!/[.](pdf|docx)$/i.test(file.name))throw Error("Please use a PDF or DOCX up to 5 MB.");
   if(demo){stash({...files,[id]:file});tell("Demo file attached for this view only.");return}
   const res=await fetch("/api/astrotalk/resume?id="+id,{method:"POST",body:file});
   if(!res.ok)throw Error("Upload failed");
   update(await hiringList());tell("Private résumé attached.");
 }
 return <section className="hiring">
  <article><header><h2>LinkedIn Apply Connect</h2><em>{demo?"Demo":configured?"Keys configured":"Awaiting deployment"}</em></header>
   <p>Use the job code as the external job ID. LinkedIn sends new applications to <code>/api/webhooks/linkedin</code>. For earlier applications, import a Recruiter export.</p>
   <a target="_blank" rel="noreferrer" href="https://www.linkedin.com/talent/">Open LinkedIn Recruiter <ExternalLink/></a>
   <details><summary>+ Create vacancy</summary>
    <form onSubmit={addJob}><label>Job code<input required name="code" placeholder="AT-HR-101"/></label><label>Role title<input required name="title"/></label><label>Openings<input type="number" min="1" name="openings" defaultValue="1"/></label><label>Role requirements<textarea name="requirements" required minLength={5}/></label><button className="primary" disabled={busy}>Create vacancy</button></form>
   </details>
   <label>Vacancy<select value={code} onChange={e=>{choose(e.target.value);stage([]);show([]);tell("")}}>{data.jobs.map(j=><option value={j.code} key={j.id}>{j.code} · {j.title} {!j.active&&"(closed)"}</option>)}</select></label>
   {job&&<><p>{job.requirements}</p><div className="filters"><b>{job.openings} openings · {applicants.length} applications · {applicants.filter(r=>!r.resumeName&&!files[r.id]).length} missing résumés</b>
   <button disabled={busy} onClick={()=>task(async()=>{if(!demo)await setVacancy(job.id,!job.active);update({...data,jobs:data.jobs.map(j=>j.id===job.id?{...j,active:!job.active}:j)})})}>{job.active?"Close vacancy":"Reopen"}</button></div></>}
   {job?.active&&<>
    <label><Upload/> Recruiter XLSX or CSV · Name, Email, LinkedIn URL, Date Applied<input type="file" accept=".csv,.xlsx" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void task(()=>parse(f));e.target.value=""}}/></label>
    {!!batch.length&&<div><p>Preview · {batch.slice(0,4).map(r=>r.name).join(", ")}</p><button className="primary" disabled={busy} onClick={()=>task(()=>accept(batch))}>Import {batch.length} applicants</button></div>}
    {issues.slice(0,10).map(x=><small key={x}>{x}</small>)}
    <details><summary>+ Add an application manually</summary><form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;void task(async()=>{
      const parsed=candidateSchema.safeParse({...Object.fromEntries(new FormData(form)),source:"Manual",appliedAt:new Date().toISOString()});
      if(!parsed.success)throw Error("Please enter a valid name and email.");
      await accept([parsed.data]);form.reset();
    })}}><label>Applicant name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><button disabled={busy}>Save application</button></form></details>
   </>}
   {demo&&<small>Demo only. Use fictional applicants. No files are uploaded to Supabase.</small>}
   <p role="status">{busy?"Working…":notice}</p>
  </article>
  {job&&<article><header><h2>Applicant inbox</h2><input placeholder="Search name or email" value={filter} onChange={e=>search(e.target.value)}/></header>
   {applicants.filter(a=>(a.name+a.email).toLowerCase().includes(filter.toLowerCase())).map(a=>{
     const record=rows.find(r=>r.id===a.caseId);
     return <div className="line" key={a.id}><span><b>{a.name}</b><small>{a.email}</small><small>{a.source} · {new Date(a.appliedAt).toLocaleDateString("en-IN")}</small></span>
      {a.profileUrl&&<a href={a.profileUrl} rel="noreferrer" target="_blank">Profile ↗</a>}
      {a.resumeName||files[a.id]?<button onClick={()=>task(async()=>{
        const link=document.createElement("a");link.href=demo?URL.createObjectURL(files[a.id]):await signedResume(a.id);
        link.download=files[a.id]?.name||a.resumeName||"resume";link.click();
        if(demo)setTimeout(()=>URL.revokeObjectURL(link.href),5000);
      })}><FileText/> Résumé</button>:<label>Attach résumé<input type="file" accept=".pdf,.docx" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void task(()=>upload(a.id,f))}}/></label>}
      {record&&<button onClick={()=>open(record)}>{["Applied","Interview","Offer","Joined","Not selected"][record.details.stage]} →</button>}</div>
   })}
  </article>}
 </section>
}
