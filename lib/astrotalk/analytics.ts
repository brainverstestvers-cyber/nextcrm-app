import { z } from "zod";
import { desks, type Work } from "./desks";

export type Team = keyof typeof desks;
export const commercial = ["store","product","sales","finance","leadership","data"];
export const day = 86400000;
export const dateAt = (today:string, offset:number) =>
  new Date(Date.parse(today)+offset*day).toISOString().slice(0,10);

export const reportSchema = z.object({
  today:z.string(), goal:z.number().nullable(),
  daily:z.array(z.object({day:z.string(),sales:z.number(),paid:z.number(),orders:z.number(),cancelled:z.number()})),
  products:z.array(z.object({id:z.string(),name:z.string(),sku:z.string(),sales:z.number(),
    previous:z.number(),units:z.number(),cancelled:z.number(),cost:z.number().nullable()}))
});
export type Report = z.infer<typeof reportSchema>;
export const change = (n:number, baseline:number) => baseline > 0 ?
  ((n-baseline)/baseline*100).toFixed(1)+"%" : n>0 ? "New" : "—";

export function orderSummary(report:Report, days:number) {
  const from = dateAt(report.today,1-days);
  const current = report.daily.filter(d=>d.day>=from);
  const total = (key:"paid"|"cancelled"|"orders"|"sales") => current.reduce((n,d)=>n+d[key],0);
  const sales=total("sales"), paid=total("paid");
  const previous = report.daily.reduce((n,d)=>n+(d.day<from?d.sales:0),0);
  const products=report.products.map(p=>({...p,delta:p.sales-p.previous,
    margin:p.cost===null||!p.sales ? null : (p.sales-p.cost*p.units)*100/p.sales,
    share:sales ? p.sales/sales*100 : 0}));
  return {sales,previous,paid,average:paid?sales/paid:0,
    cancellations:total("orders") ? total("cancelled")/total("orders")*100 : null,
    cancelled:total("cancelled"), products, runRate:sales/days*30};
}

export function departmentAnalysis(team:Team, rows:Work[], now:number, days:number) {
  // Midnight in India. All intervals are half-open, with the current day included.
  const end = Math.floor((now+19800000)/day)*day+day-19800000;
  const start = end-days*day;
  const current=rows.filter(r=>Date.parse(r.createdAt)>=start && Date.parse(r.createdAt)<end);
  const prior=rows.filter(r=>Date.parse(r.createdAt)>=start-days*day && Date.parse(r.createdAt)<start);
  function summarize(group:Work[]) {
    const completed=group.filter(r=>r.details.stage===3);
    const closed=group.filter(r=>r.details.stage>=3);
    const overdue=group.filter(r=>!r.resolvedAt && Date.parse(r.dueAt)<now);
    const sum=group.reduce((n,r)=>n+r.details.amount,0);
    return {count:group.length,open:group.length-closed.length,overdue:overdue.length,
      completed:completed.length, rate:closed.length ? 100*completed.length/closed.length : null,
      measure:["leadership","quality"].includes(team) && group.length ? sum/group.length : sum};
  }
  const segments=desks[team].options.map(category=>{
    const group=current.filter(r=>r.details.category===category);
    return { category,group,...summarize(group),previous:prior.filter(r=>r.details.category===category).length };
  });
  return {current:summarize(current),previous:summarize(prior),segments,
    backlog:rows.filter(r=>!r.resolvedAt && Date.parse(r.createdAt)<start).length};
}

export const coaching:Record<Team,string>={
  support:"Group repeat complaints by channel and review the oldest unresolved cases.",
  astrologers:"Check which specialization has partners waiting for screening and reserve interview slots.",
  quality:"Review overdue audits before signing off. Check recurring evidence gaps.",
  finance:"Match overdue exceptions against the provider ledger before approving refunds.",
  store:"Check courier delays and replacement requests before increasing dispatch volume.",
  sales:"Compare wins among closed enquiries by lead source. Follow up on overdue opportunities first.",
  marketing:"Compare planned spend with delivery by channel before committing the next budget.",
  product:"Review the journeys with the highest reported impact. Validate repeated reports before prioritizing fixes.",
  engineering:"Review incidents by severity and confirm mitigation for overdue work.",
  data:"Investigate recurring requests for the same dataset and schedule a reusable report.",
  people:"Check role pipelines for delayed interviews and assign a recruiter to pending follow-ups.",
  leadership:"Review initiatives by health and agree an owner and deadline for each blocker.",
};

// Deterministic sample orders. No fallback to simulated data for signed-in employees.
export function exampleReport(today:string,days:number):Report {
  const products=["Rose quartz bracelet","Rudraksha mala","Citrine pendant","Copper yantra","Amethyst ring"].map((name,i)=>({
    id:"demo-"+i, name, sku:"AT-10"+i, cost:[310,520,610,240,860][i],
    sales:0,previous:0,units:0,cancelled:0,
  }));
  const daily=Array.from({length:days*2},(_,i)=>{
    const recent=i>=days;
    let sales=0,paid=0,cancelled=0;
    products.forEach((p,j)=>{
      const count=1+(i*7+j*3)%5+(recent?[5,3,0,1,0]:[2,1,4,2,1])[j];
      const amount=count*[699,999,1299,399,899][j];
      const lost=(i+j)%4===0?1:0;
      if(recent){p.sales+=amount;p.units+=count;p.cancelled+=lost}
      else p.previous+=amount;
      sales+=amount;paid+=count;cancelled+=lost;
    });
    return {day:dateAt(today,i-days*2+1),sales,paid,orders:paid+cancelled,cancelled};
  });
  return {today,goal:days*24000,daily,products};
}
