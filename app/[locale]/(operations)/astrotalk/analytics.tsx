"use client";

import { useEffect, useCallback, useState, type FormEvent } from "react";
import { ArrowDownToLine, ArrowRight, ChartColumn, RotateCw } from "lucide-react";
import { Breakdowns } from "./breakdowns";
import type { Slice } from "@/lib/astrotalk/breakdowns";
import { salesReport } from "@/actions/astrotalk/analytics";
import { change, coaching, dateAt, departmentAnalysis, exampleReport, orderSummary, type Report, type Team } from "@/lib/astrotalk/analytics";
import { desks, type Work } from "@/lib/astrotalk/desks";
import "./analytics.css";

const pct=(n:number|null)=>n===null?"—":n.toFixed(1)+"%";
const number=(n:number)=>n.toLocaleString("en-IN",{maximumFractionDigits:2});
type Draft = { title:string; ref:string; note:string };
function download(name:string,rows:unknown[][]){
  const csv=rows.map(row=>row.map(value=>{
    const text=String(value??"");
    const safe=typeof value==="string" && /^\s*[=+@-]/.test(text)?"'"+text:text;
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));
  a.download=name+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

export function Analytics({admin,team,rows,now,demo,commercial,open,follow}:{
  admin:boolean;team:Team;rows:Work[];now:number;demo:boolean;commercial:boolean;
  open:(row:Work)=>void;follow:(item:Draft)=>void;
}){
  const [days,period]=useState(30);
  const [iso,currency]=useState("INR");
  const [selected,select]=useState("");
  const [sort,rank]=useState("sales");
  const [query,search]=useState("");
  const [pending,loading]=useState(false);
  const [error,warn]=useState("");
  const [report,setReport]=useState<Report|null>(null);
  const [saved,notify]=useState(false);
  const d=desks[team], stats=departmentAnalysis(team,rows,now,days);
  const group=stats.segments.find(s=>s.category===selected);
  const today=new Date(now+19800000).toISOString().slice(0,10);
  const money=(n:number)=>n.toLocaleString("en-IN",{style:"currency",currency:iso,maximumFractionDigits:2});
  const load=useCallback(async (span:number,code:string,target?:number) => {
    loading(true);warn("");notify(false);
    try {
      if (demo) {
        const key="sales-goal-"+team+"-"+span;
        const sample=exampleReport(today,span);
        if(target)sessionStorage.setItem(key,String(target));
        sample.goal=Number(sessionStorage.getItem(key))||sample.goal;
        setReport(sample);
      } else setReport(await salesReport(team,code,span,target));
      if(target)notify(true);
    } catch { warn("Could not load the sales report. Refresh and check your manager access."); }
    finally {loading(false)}
  },[demo,team,today]);
  useEffect(()=>{
    if (!commercial) return;
    const timer=setTimeout(()=>void load(days,iso),0);
    return ()=>clearTimeout(timer);
  },[commercial,days,iso,load]);
  function updateGoal(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    void load(days,iso,Number(new FormData(e.currentTarget).get("goal")));
  }
  const summary=report && orderSummary(report,days);
  const products=summary?.products.filter(p=>(p.name+" "+p.sku).toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>sort==="decline"?a.delta-b.delta:sort==="units"?b.units-a.units:sort==="cancel"?b.cancelled-a.cancelled:b.sales-a.sales)??[];
  const dates=Array.from({length:days},(_,i)=>dateAt(report?.today??today,1-days+i));
  const daily=new Map(report?.daily.map(r=>[r.day,r.sales]));
  const high=Math.max(1,...(report?.daily.map(r=>r.sales)??[]));
  const decline=summary?.products.filter(p=>p.delta<0).sort((a,b)=>a.delta-b.delta)[0];
  const salesFile=team+"-"+dates[0]+"-"+iso;
  const fileRows=stats.segments.map(s=>[s.category,s.count,s.previous,s.open,s.overdue,s.completed,s.rate,s.measure]);
  return <div className="insights">
    <div className="filters">
      <select aria-label="Analysis period" value={days} disabled={pending} onChange={e=>{
        const n=Number(e.target.value);period(n);setReport(null);select("");
      }}>{[7,30,90].map(n=><option key={n} value={n}>Last {n} days</option>)}</select>
      {commercial&&!demo&&<select aria-label="Sales currency" disabled={pending} value={iso} onChange={e=>{
        currency(e.target.value);setReport(null);
      }}>{["INR","USD","EUR","CZK"].map(c=><option key={c}>{c}</option>)}</select>}
      <small>{dates[0]} – {dates[days-1]} · compared with the previous {days} days</small>
      {commercial&&<button className="primary" disabled={pending} onClick={()=>load(days,iso)}><RotateCw />{pending?"Loading…":report?"Refresh sales":"Load sales"}</button>}
    </div>
    {error&&<p role="alert">{error}</p>}
    {commercial&&!report&&!pending&&<article><h2>Product sales</h2><p>Load paid orders, cancellation rates, estimated margins and the team target for this period.</p></article>}
    {report&&summary&&<>
      <div className="biz-kpis">
        <article><small>Paid sales · excluding VAT</small><b>{money(summary.sales)}</b><small>{change(summary.sales,summary.previous)} vs {money(summary.previous)}</small></article>
        <article><small>Paid orders</small><b>{summary.paid}</b><small>Average {summary.paid?money(summary.average):"—"}</small></article>
        <article><small>Cancellation rate</small><b>{pct(summary.cancellations)}</b><small>{summary.cancelled} cancelled orders</small></article>
        <article><small>30-day sales pace</small><b>{money(summary.runRate)}</b><small>At the current daily average</small></article>
      </div>
      <Breakdowns key={iso+days} {...{team,days,demo,admin,download}} today={report.today} iso={iso as Slice["iso"]}/>
      <div className="biz-split">
        <article>
          <h2>Daily sales</h2>
          <p><span className="biz-key"/> This period &nbsp; <span className="biz-key old"/> Previous period</p>
          <div className="biz-plot" role="img" aria-label={"Daily sales in "+iso+" compared with the prior period"}>
            {dates.map(date=>{
              const previous=dateAt(date,-days);
              const current=daily.get(date)??0, old=daily.get(previous)??0;
              return <div key={date} title={date+" · "+money(current)+" / "+previous+" · "+money(old)}>
                <i style={{height:100*Math.max(0,current)/high+"%"}}/><i style={{height:100*Math.max(0,old)/high+"%"}}/>
              </div>;
            })}
          </div>
          <div className="line"><small>{dates[0]}</small><small>{dates[days-1]}</small></div>
          {!report.daily.length&&<p>No eligible orders in this currency for either period.</p>}
          <button onClick={()=>download(salesFile+"-daily",[["Order date","Paid sales","Paid orders","Cancelled","Eligible orders"],...report.daily.map(r=>[r.day,r.sales,r.paid,r.cancelled,r.orders])])}><ArrowDownToLine/>Daily CSV</button>
        </article>
        <article>
          <h2>{days}-day sales target</h2>
          {report.goal ? <>
            <p><b>{pct(summary.sales/report.goal*100)}</b> of {money(report.goal)}</p>
            <progress max={report.goal} value={Math.max(0,summary.sales)}/>
            <p>{report.goal>summary.sales?money(report.goal-summary.sales)+" below target":"Target reached"}</p>
          </>:<p>Set a rolling target for this department.</p>}
          <form key={days+iso+String(report.goal)} onSubmit={updateGoal}>
            <label>Team target ({iso})<input type="number" name="goal" min=".01" max="1000000000000" step=".01" required defaultValue={report.goal??""}/></label>
            <button className="primary" disabled={pending}>Save target</button>
          </form>
          {saved&&<p role="status">Target saved.</p>}
        </article>
      </div>
      <article>
        <div className="line"><h2>Product performance</h2>
          <button onClick={()=>download(salesFile,[["Product","SKU","Units","Sales","Previous sales","Change","Share %","Est. margin %","Cancellations"],
            ...products.map(p=>[p.name,p.sku,p.units,p.sales,p.previous,p.delta,p.share,p.margin,p.cancelled])])}><ArrowDownToLine/>Product CSV</button>
        </div>
        {decline&&<p className="biz-callout"><b>{decline.name}</b> had the largest sales drop, down {money(-decline.delta)}. Review availability, pricing and cancelled orders before changing the offer.</p>}
        <div className="filters">
          <input type="search" aria-label="Search products" placeholder="Product name or SKU" value={query} onChange={e=>search(e.target.value)}/>
          <select aria-label="Rank products" value={sort} onChange={e=>rank(e.target.value)}>
            <option value="sales">Highest sales</option><option value="decline">Largest decline first</option>
            <option value="units">Most units</option><option value="cancel">Most cancellations</option>
          </select>
        </div>
        <div className="biz-table"><table>
          <thead><tr>{["Product","Units","Sales","Change","Share","Est. margin","Cancelled","Next step"].map(s=><th key={s}>{s}</th>)}</tr></thead>
          <tbody>{products.map(p=><tr key={p.id}>
            <td><b>{p.name}</b><small>{p.sku}</small></td><td>{number(p.units)}</td><td>{money(p.sales)}</td>
            <td className={p.delta<0?"decrease":""}>{change(p.sales,p.previous)}<small>{money(p.delta)}</small></td>
            <td>{pct(p.share)}</td><td className={p.margin!==null&&p.margin<0?"decrease":""}>{pct(p.margin)}</td><td>{p.cancelled}</td>
            <td><button onClick={()=>follow({title:("Review "+p.name).slice(0,160),ref:("SKU-"+(p.sku||p.id)).slice(0,120),
              note:"Review "+p.name.slice(0,150)+" for "+dates[0]+" to "+dates[days-1]+". Sales "+money(p.sales)+" vs "+money(p.previous)+", "+p.cancelled+" cancelled. "+coaching[team]})}>Create action <ArrowRight/></button></td>
          </tr>)}</tbody>
        </table></div>
        {!products.length&&<p>No matching products.</p>}
        <small>Sales use order date and paid subtotals before VAT. Margin uses current unit cost in the same currency and excludes shipping, refunds and fees. Cancellation rate includes confirmed, delivered, invoiced, paid and cancelled orders. A cancelled basket may include multiple products.</small>
      </article>
    </>}
    <article>
      <div className="line"><h2>{d.name} · {d.category.toLowerCase()} analysis</h2>
        <button onClick={()=>download(team+"-work-"+dates[0],[[d.category,"Created","Prior period","Open","Overdue","Completed","Success %",d.amount],...fileRows])}><ArrowDownToLine/>Team CSV</button>
      </div>
      <p className="biz-callout"><ChartColumn/> {coaching[team]}</p>
      <p>{stats.current.count} records created · {stats.previous.count} in the prior period · {stats.backlog} older items still open</p>
      <div className="biz-table"><table>
        <thead><tr>{[d.category,"New","Previous","Open","Overdue","Completed","Success",d.amount].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{stats.segments.map(s=><tr key={s.category}>
          <td><button aria-pressed={selected===s.category} onClick={()=>select(s.category)}>{s.category} <ArrowRight/></button></td>
          <td>{s.count}</td><td>{s.previous}</td><td>{s.open}</td><td>{s.overdue}</td><td>{s.completed}</td>
          <td>{pct(s.rate)}</td><td>{s.count?number(s.measure):"—"}</td>
        </tr>)}</tbody>
      </table></div>
      <small>Success is the share of closed records completed successfully. Percentage fields show averages. Other fields show totals across records created during the period. Reported users may overlap. Work values are separate from paid sales.</small>
      {group&&<div className="biz-list"><h2>{group.category} · {group.count} records</h2>
        {!group.count&&<p>No records created during this period.</p>}
        {group.group.map(r=><button key={r.id} onClick={()=>open(r)}>{r.title} · {r.owner||"Unassigned"} <ArrowRight/></button>)}
      </div>}
    </article>
  </div>;
}
