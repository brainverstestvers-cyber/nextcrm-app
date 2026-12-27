import { z } from "zod";
import { departmentById, priorities } from "./departments";
import { desks, metrics, type Work } from "./desks";
import { plan, playbooks } from "./briefing";

export type Team = keyof typeof desks;

// These are trusted workflow instructions. Never interpolate customer or employee text.
export const departmentTools: Record<Team, {title:string; task:string; review:string; draft:string}> = {
  support: {
    title:"Resolution triage",
    task:"Design a triage order by channel and workflow. Separate verification from escalation and propose a customer update.",
    review:"Check session evidence before routing disputed charges to Finance.",
    draft:"Thanks for flagging this. We need to verify the session and payment history. We’ll share an update by [time].",
  },
  astrologers: {
    title:"Shift coverage",
    task:"Identify availability checks and trial scheduling gaps. Propose a coverage plan without rating partners.",
    review:"Confirm languages and available hours before filling gaps in the shift roster.",
    draft:"Could you confirm your available hours, languages and preferred trial slot for [date]?",
  },
  quality: {
    title:"Audit sampling",
    task:"Suggest a risk-based audit sample and evidence checklist for a second reviewer. Do not infer fault.",
    review:"Separate policy escalations from routine audits and request an independent evidence check.",
    draft:"Please review [policy reference] against the session evidence and record any gaps before sign-off.",
  },
  finance: {
    title:"Reconciliation exceptions",
    task:"Group reconciliation risks by workflow and missing evidence. Specify independent checks before any approval.",
    review:"Match ledger and gateway entries, then identify who can independently verify each exception.",
    draft:"Please reconcile [reference] against the ledger and gateway. Record the variance and route it for independent review.",
  },
  store: {
    title:"Dispatch recovery",
    task:"Prioritize stalled dispatches, missing tracking details and return reviews. Include a courier escalation checkpoint.",
    review:"Separate untracked shipments from return requests before checking courier cutoffs.",
    draft:"Please confirm the packing status and tracking reference for [order]. Flag any delay before [cutoff].",
  },
  sales: {
    title:"Conversion coaching",
    task:"Plan a consent-first callback sequence by sales stage. Suggest two discovery questions and one conversion metric.",
    review:"Verify contact permission before scheduling callbacks. Separate enquiries from purchase follow-ups.",
    draft:"If you’d like to continue, which option would you like to compare? We can share pricing and details through your preferred channel.",
  },
  marketing: {
    title:"Launch readiness",
    task:"Build a pre-launch checklist covering audience eligibility, creative readiness, scheduling and a measurable experiment.",
    review:"Review opt-outs, approval status and launch timing before scheduling delivery.",
    draft:"For [campaign], please confirm the eligible audience, creative approval, tracking links and launch window.",
  },
  product: {
    title:"Discovery experiment",
    task:"Propose a testable product hypothesis from the workflow mix, the evidence still needed, and a validation metric. Distinguish guesses from facts.",
    review:"Check reported reach against independent examples before choosing a validation experiment.",
    draft:"For [journey], we want to test whether [change] improves [metric]. Please share evidence and a baseline.",
  },
  engineering: {
    title:"Incident coordination",
    task:"Prepare an incident coordination plan. Prioritize severity, ownership, mitigation verification and update cadence.",
    review:"Confirm the incident lead, affected service and next update time for major incidents.",
    draft:"Impact under review for [service]. Owner [lead] will verify the mitigation and update the team by [time].",
  },
  data: {
    title:"Validation checklist",
    task:"Design validation checks for report requests and data quality issues. Include source reconciliation and release criteria.",
    review:"Verify metric definitions, time zones and row counts before sharing results.",
    draft:"Please confirm [metric], reporting period and exclusions. Reconcile source totals before publishing the report.",
  },
  people: {
    title:"Interview coordination",
    task:"Plan interviewer capacity, pending feedback reminders and onboarding logistics. Never assess, rank, select or reject people.",
    review:"Confirm interview availability and collect outstanding feedback before scheduling next steps.",
    draft:"Could you confirm your availability for [time] and share any scheduling requirements for the upcoming interview?",
  },
  leadership: {
    title:"Decision agenda",
    task:"Turn blocked and at-risk initiatives into a decision agenda with dependencies, accountable roles and review dates.",
    review:"Separate decisions awaiting a sponsor from dependencies that teams can resolve directly.",
    draft:"For [initiative], please confirm the unresolved dependency, decision owner and review date before the next operating review.",
  },
};

export const modes = ["Specialist","Daily plan","Handover","Bottlenecks","Draft"] as const;
export const languages = ["English","Hindi","Hinglish"] as const;
export const horizons = [4,12,24,48] as const;
export const filters = {all:"All records",mine:"Assigned to me",open:"Open only",unassigned:"Unassigned",late:"Overdue",due:"Follow-ups due",soon:"Due soon"};
export const views = {board:"Board",schedule:"Schedule",assistant:"Today & AI helper",analytics:"Business analytics"};
export const sortOptions = {deadline:"Earliest deadline",priority:"Highest priority",recent:"Newest first"};

const workflow = (team:Team) => z.string().refine(value =>
  (departmentById(team)!.workflows as readonly string[]).includes(value));
const hours = z.number().refine(value => horizons.some(h => h===value));
const common = {mode:z.enum(modes),language:z.enum(languages),hours};
export const requestSchema = (team:Team) => z.object({...common,workflow:workflow(team).optional()}).strict();
export type BriefRequest = z.infer<ReturnType<typeof requestSchema>>;
export const preferences = (team:Team) => z.object({
  ...common, workflow:workflow(team),priority:z.enum(priorities),
  view:z.enum(["board","schedule","assistant","analytics"]),
  filter:z.enum(["all","mine","open","unassigned","late","due","soon"]),
  sort:z.enum(["deadline","priority","recent"]),
  compact:z.boolean(), showAmount:z.boolean(),
}).strict();
export type Preferences = z.infer<ReturnType<typeof preferences>>;
export type DeskSettings = {personal:Preferences|null;shared:Preferences|null};
export const settingsSchema = (team:Team) => z.object({
  personal:preferences(team).nullable(),shared:preferences(team).nullable(),
});
export function defaults(team:Team):Preferences {
  return { mode:"Specialist",language:"English",hours:24,workflow:departmentById(team)!.workflows[0],
    priority:"normal",view:"board",filter:"all",sort:"deadline",compact:false,showAmount:false };
}

export function dueSoon(row:Work,now:number,hours:number){
  const left=Date.parse(row.dueAt)-now;
  return !row.resolvedAt && left>=0 && left<=hours*3600000;
}
export function orderWork(a:Work,b:Work,sort:Preferences["sort"]) {
  if(sort==="recent") return Date.parse(b.createdAt)-Date.parse(a.createdAt);
  const priority=sort==="priority"?priorities.indexOf(b.priority)-priorities.indexOf(a.priority):0;
  return priority || Date.parse(a.dueAt)-Date.parse(b.dueAt);
}

// Build the model payload from fixed labels and counts only, even for one workflow.
export function briefingData(team:Team,rows:Work[],now:number,hours:number,scope?:string){
  const selected=rows.filter(r=>r.department===team&&(!scope||r.workflow===scope));
  const active=selected.filter(r=>!r.resolvedAt);
  const {open,completed,overdue,due}=metrics(team,selected,now);
  const flags:Record<string,number>={};
  for(const item of plan(team,active,now)) for(const flag of item.flags) flags[flag]=(flags[flag]||0)+1;
  const count=(predicate:(r:Work)=>boolean)=>active.filter(predicate).length;
  return {
    open, completed, overdue, followUpsDue:due, hours, soon:count(r=>dueSoon(r,now,hours)),
    urgent:count(r=>r.priority==="urgent"), unassigned:count(r=>!r.ownerId), flags,
    stages:desks[team].stages.slice(0,3).map((name,i)=>({name,count:count(r=>r.details.stage===i)})),
    categories:desks[team].options.map(name=>({name,count:count(r=>r.details.category===name)})),
    workflows:departmentById(team)!.workflows.filter(w=>!scope||w===scope).map(name=>({name,count:count(r=>r.workflow===name)})),
    remaining:desks[team].checks.map((name,i)=>({name,count:count(r=>!r.details.checks[i])})),
  };
}
type Summary = ReturnType<typeof briefingData>;
export function instruction(team:Team,mode:BriefRequest["mode"]){
  return {
    Specialist:departmentTools[team].task,
    "Daily plan":"Sequence three actions for today using deadlines and unfinished checks.",
    Handover:"Write a concise shift handover covering open work, risk, and next shift responsibilities.",
    Bottlenecks:"Identify the largest queue and missing checks. Propose a testable change and a way to measure it.",
    Draft:"Write one short editable message following this sample's audience and purpose. Keep bracketed placeholders, omit internal counts and any unverified promises. Return just the message. Sample: "+departmentTools[team].draft,
  }[mode];
}
export function localBrief(team:Team,data:Summary,mode:BriefRequest["mode"]){
  if(mode==="Draft") return departmentTools[team].draft;
  const top=(items:Summary["stages"])=>[...items].sort((a,b)=>b.count-a.count)[0];
  const stage=top(data.stages),check=top(data.remaining);
  const first={
    Specialist:departmentTools[team].review,
    "Daily plan":playbooks[team][1],
    Handover:`${data.open} open · ${data.unassigned} unassigned · ${data.followUpsDue} follow-ups due`,
    Bottlenecks:Object.entries(data.flags).sort((a,b)=>b[1]-a[1]).map(([key,n])=>key+" ("+n+")").join(" · ")||"No exceptions flagged.",
  }[mode];
  if(!data.open) return first+"\nNo open work in this selection.";
  return [first,`${stage.name} has the largest queue (${stage.count}). ${data.overdue} overdue across all stages. ${data.soon} due within ${data.hours} hours.`,
    check.count ? `Next check for ${check.count} records — ${check.name}.` : "All completion checks are done. Review for closure."].join("\n");
}
