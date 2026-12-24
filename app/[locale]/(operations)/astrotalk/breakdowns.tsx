"use client";

import { useState } from "react";
import { ArrowDownToLine, X } from "lucide-react";
import { salesBreakdown, importDimensions } from "@/actions/astrotalk/analytics";
import { breakdownInput, dimensions, sampleBreakdown, upload, type Bucket, type Slice } from "@/lib/astrotalk/breakdowns";
import { dateAt } from "@/lib/astrotalk/analytics";

type Props={team:string;today:string;days:number;iso:Slice["iso"];demo:boolean;admin:boolean;
  download:(name:string,rows:unknown[][])=>void};
const calendar=["week","month","year"];
const label=(str:string)=>str[0].toUpperCase()+str.slice(1);

export function Breakdowns({team,today,days,iso,demo,admin,download}:Props){
  const [input,setInput]=useState<Slice>({team,iso,from:dateAt(today,1-days),to:today,dimension:"month",filters:{}});
  const [names,setNames]=useState<Record<string,string>>({});
  const [rows,results]=useState<Bucket[]|null>(null);
  const [pending,busy]=useState(false);
  const [message,warn]=useState("");
  const [file,setFile]=useState<ReturnType<typeof upload.parse>>([]);
  const {from,to,dimension,filters}=input;
  const isTime=calendar.includes(dimension);
  const high=Math.max(1,...(rows??[]).map(b=>b.sales));
  const money=(value:number)=>value.toLocaleString("en-IN",{style:"currency",currency:iso,maximumFractionDigits:2});
  function update(patch:Partial<Slice>){
    results(null);warn("");
    setInput({...input,...patch});
  }
  async function run(next:Slice){
    update(next);
    const check=breakdownInput.safeParse(next);
    if(!check.success){warn("Choose dates in order, up to five years apart.");return}
    busy(true);
    try{
      const data=demo?sampleBreakdown(next,today,days):await salesBreakdown(next);
      results(data.sort((a,b)=>calendar.includes(next.dimension)?a.key.localeCompare(b.key):b.sales-a.sales));
    }catch{warn("Report unavailable. Check department access or try again.");}
    finally{busy(false)}
  }
  function drill(row:Bucket){
    setNames({...names,[dimension]:row.caption||row.key});
    void run({...input,filters:{...filters,[dimension]:row.key},dimension:dimension==="city"?"area":"month"});
  }
  async function preview(file?:File){
    setFile([]);warn("");
    if(!file)return;
    busy(true);
    try{
      if(file.size>500000)throw Error();
      const parser=(await import("papaparse")).default;
      const csv=parser.parse(await file.text(),{header:true,skipEmptyLines:"greedy"});
      if(csv.errors.length)throw Error();
      setFile(upload.parse(csv.data));
    }catch{warn("Check the CSV headers, duplicate order numbers, field values and 500-row limit.");}
    finally{busy(false)}
  }
  async function submit(){
    if(!window.confirm("Replace optional reporting fields for "+file.length+" orders? Blank values clear earlier entries."))return;
    busy(true);
    try{
      const count=await importDimensions(file);
      setFile([]);results(null);warn("Updated "+count+" orders. Run the report again.");
    }catch{warn("Import failed. Verify each order number and administrator access.");}
    finally{busy(false)}
  }
  return <article className="slices">
    <div className="line"><h2>Sales breakdown</h2>
      {rows && rows.length>0&&<button onClick={()=>download(team+"-"+dimension+"-"+from+"-"+to,
        [[label(dimension),"Paid orders","Units","Sales ("+iso+")","Cancelled","From","To","Filters"],...rows.map(r=>
          [r.caption||r.key,r.paid,r.units,r.sales,r.cancelled,from,to,Object.keys(filters).map(k=>k+"="+names[k]).join(", ")])])}>
        <ArrowDownToLine/>Breakdown CSV</button>}
    </div>
    <p>Choose a period and group paid sales by calendar, product or customer segment.</p>
    <div className="filters">
      <label>From<input type="date" value={from} max={today} disabled={pending} onChange={e=>update({from:e.target.value})}/></label>
      <label>To<input type="date" value={to} max={today} disabled={pending} onChange={e=>update({to:e.target.value})}/></label>
      <label>Group by<select aria-label="Group by" value={dimension} disabled={pending} onChange={e=>update({dimension:e.target.value as Slice["dimension"]})}>
        {dimensions.map(key=><option key={key} value={key}>{label(key)}</option>)}
      </select></label>
      <button className="primary" disabled={pending} onClick={()=>run(input)}>{pending?"Loading…":"Run report"}</button>
    </div>
    <div className="slice-shortcuts">
      <button disabled={pending} onClick={()=>run({...input,from:dateAt(today,-83),to:today,dimension:"week"})}>12 weeks</button>
      <button disabled={pending} onClick={()=>run({...input,from:today.slice(0,4)+"-01-01",to:today,dimension:"month"})}>Year to date</button>
      <button disabled={pending} onClick={()=>run({...input,from:(Number(today.slice(0,4))-4)+"-01-01",to:today,dimension:"year"})}>5 years</button>
      {Object.keys(filters).map(key=><button key={key} disabled={pending} onClick={()=>{
        const next={...filters};delete next[key as keyof typeof filters];void run({...input,filters:next});
      }}>{label(key)} · {names[key]} <X/></button>)}
    </div>
    {!isTime&&<small>Select a row to filter the next report by that group. Select a filter above to remove it.</small>}
    {rows&&rows.length>0&&<div className="biz-table"><table>
      <thead><tr><th>{label(dimension)}</th><th>Paid orders</th><th>Units</th><th>Sales · {iso}</th><th>Avg. per order</th><th>Cancelled</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.key}>
        <td>{isTime?r.key:<button disabled={pending} onClick={()=>drill(r)}>{r.caption||r.key}</button>}</td>
        <td>{r.paid}</td><td>{r.units.toLocaleString("en-IN",{maximumFractionDigits:4})}</td>
        <td>{money(r.sales)}<div className="slice-bar" style={{width:Math.max(0,r.sales/high*100)+"%"}}/></td>
        <td>{r.paid?money(r.sales/r.paid):"—"}</td><td>{r.cancelled}</td>
      </tr>)}</tbody>
    </table></div>}
    {rows?.length===0&&<p>No groups available for these filters and reporting limits.</p>}
    <small>Weeks start Monday. Only periods with matching lines appear. Area uses locality, then postal code or state. Unknown indicates missing information. One basket can contain multiple products. Gender reports show only groups with at least five customer accounts.</small>
    {admin&&!demo&&<details>
      <summary>Import order details</summary>
      <p>Upload up to 500 unique orders. Only import self-reported gender with permission. Enter yes in self_reported when gender is present. Blank fields clear earlier overrides.</p>
      <p>Gender options include Woman, Man, Non-binary, Other and Prefer not to say.</p>
      <button onClick={()=>download("order-details",[["order_number","area","city","gender","self_reported"]])}>Download CSV template</button>
      <input type="file" aria-label="Order details CSV" disabled={pending} accept=".csv" onChange={e=>preview(e.target.files?.[0])}/>
      {file.length>0&&<button disabled={pending} className="primary" onClick={submit}>Update {file.length} orders</button>}
    </details>}
    {message&&<p role="status">{message}</p>}
  </article>;
}
