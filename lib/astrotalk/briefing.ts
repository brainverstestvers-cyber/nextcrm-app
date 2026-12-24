import {desks,type Work} from "./desks";

type Team=keyof typeof desks;
export const playbooks: Record<Team,[string,string,string,string]>={
 people:["Interview prep","Confirm interviewer availability and prepare role-specific questions.","Send a calendar invite after checking the time.","Collect feedback and confirm the next interview or joining checklist."],
 support:["Ticket triage","Verify the session or recharge against the customer reference.","Review call duration and wallet changes. Route payment discrepancies to Finance.","Confirm the resolution with the customer and log the response."],
 finance:["Reconciliation review","Compare gateway and ledger references before matching a payment.","Resolve any unmatched amount and document the evidence.","Get independent sign-off before recording the reconciliation. No funds are transferred here."],
 sales:["Callback plan","Verify consent and the preferred contact channel.","Prepare the relevant package and a transparent cost breakdown.","Confirm the order reference and payment before marking won."],
 marketing:["Launch readiness","Confirm target audience, opt-outs and channel.","Check creative, links, cost and launch timing.","Review delivery counts and compare campaign results with expectations."],
 quality:["Audit plan","Collect session evidence and log the policy reference.","Check high-risk cases first and assign corrective action.","Record evidence that the corrective action worked."],
 store:["Dispatch desk","Check address, SKU and inventory availability.","Verify the packing slip and capture the courier tracking number.","Confirm delivery or open a return review."],
 astrologers:["Partner readiness","Check identity and language coverage.","Schedule a trial and document the review.","Confirm available hours and check the published shift."],
 engineering:["Incident response","Confirm affected service, severity and impact.","Assign an incident lead. Record the workaround and next update time.","Verify recovery with monitoring and prepare an incident review."],
 product:["Discovery priorities","Group recurring feedback by journey and quantify reach.","Compare solutions against a measurable success criterion.","Review validation results and record the decision."],
 data:["Report quality","Confirm metric definition, time zone and exclusions.","Reconcile source counts and document anomalies.","Send the approved report reference to the requester."],
 leadership:["Blocker review","Identify the decision maker, dependency and deadline.","Assign a next step and review handoffs.","Capture the decision and measure the actual outcome."]
};
export function plan(id:Team,rows:Work[],now:number){
 return rows.filter(r=>!r.resolvedAt).map(row=>{
  const flags:string[]=[];
  const d=row.details,late=Date.parse(row.dueAt)<now;
  if(late)flags.push("Past target");
  if(row.followUpAt&&Date.parse(row.followUpAt)<now)flags.push("Follow-up due");
  if(!row.ownerId)flags.push("Unassigned");
  if(id==="store"&&d.stage===2&&!d.extra)flags.push("Missing tracking ID");
  if(id==="sales"&&!d.extra)flags.push("Confirm consent");
  if(id==="people"&&d.stage===1&&!d.checks[1])flags.push("Interview feedback pending");
  if(id==="finance"&&d.stage===2&&!d.contact)flags.push("Approver missing");
  if(id==="engineering"&&["SEV 1","SEV 2"].includes(d.category))flags.push("Major incident");
  if(id==="quality"&&["High","Critical"].includes(d.category))flags.push("Policy escalation");
  if(id==="marketing"&&d.stage===2&&!row.followUpAt)flags.push("Launch date missing");
  if(id==="product"&&d.amount>=100)flags.push("High reported reach");
  if(id==="leadership"&&d.category!=="On track")flags.push("Decision needed");
  if(id==="data"&&d.stage===2&&!d.checks[1])flags.push("Validation pending");
  if(id==="astrologers"&&d.amount<8)flags.push("Review shift coverage");
  const next=d.checks.findIndex(x=>!x);
  const score=(row.priority==="urgent"?8:row.priority==="high"?4:0)+(late?5:0)+flags.length*2;
  return {row,score,flags,next:next<0?"Review for closure":desks[id].checks[next],guide:playbooks[id][1+Math.min(2,d.stage)]}
 }).sort((a,b)=>b.score-a.score||Date.parse(a.row.dueAt)-Date.parse(b.row.dueAt));
}
