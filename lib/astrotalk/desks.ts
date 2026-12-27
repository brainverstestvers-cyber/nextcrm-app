import {z} from "zod";
import {departments,priorities} from "./departments";

type TeamId=typeof departments[number]["id"];
export type Desk={
 name:string; add:string; title:string; ref:string; category:string;
 options:string[]; amount:string; stages:string[]; checks:string[]; metric:string;
 example:[string,string,number,string[]];
};
export const desks:Record<TeamId,Desk>={
  "support": {
    "name": "Customer support",
    "add": "New ticket",
    "title": "Support queue",
    "ref": "Customer ID",
    "category": "Channel",
    "options": [
      "Chat",
      "Call",
      "Email"
    ],
    "amount": "Charge disputed (₹)",
    "stages": [
      "New",
      "Investigating",
      "Awaiting customer",
      "Resolved"
    ],
    "checks": [
      "Check session and wallet logs",
      "Document the finding",
      "Confirm response to customer"
    ],
    "metric": "Disputed value",
    "example": [
      "C-8270",
      "Chat",
      429,
      [
        "Call cut short after recharge",
        "Wallet balance not updated",
        "Review duplicate charge"
      ]
    ]
  },
  "astrologers": {
    "name": "Astrologer operations",
    "add": "Add partner",
    "title": "Partner pipeline",
    "ref": "Partner ID",
    "category": "Specialization",
    "options": [
      "Vedic",
      "Tarot",
      "Numerology",
      "Vastu"
    ],
    "amount": "Weekly hours",
    "stages": [
      "Applied",
      "Screening",
      "Trial call",
      "Activated"
    ],
    "checks": [
      "Check profile and eligibility",
      "Complete trial review",
      "Confirm availability"
    ],
    "metric": "Hours onboarded",
    "example": [
      "AST-321",
      "Vedic",
      24,
      [
        "Screen Vedic consultant",
        "Schedule Hindi trial call",
        "Confirm weekend availability"
      ]
    ]
  },
  "quality": {
    "name": "Quality & trust",
    "add": "Start review",
    "title": "Review queue",
    "ref": "Session ID",
    "category": "Risk",
    "options": [
      "Low",
      "Medium",
      "High",
      "Critical"
    ],
    "amount": "Quality score (%)",
    "stages": [
      "Reported",
      "Evidence review",
      "Corrective action",
      "Closed"
    ],
    "checks": [
      "Record evidence reference",
      "Record policy decision",
      "Confirm remediation"
    ],
    "metric": "Average quality score",
    "example": [
      "SES-2241",
      "High",
      85,
      [
        "Review consultation quality",
        "Check policy complaint",
        "Verify coaching completion"
      ]
    ]
  },
  "finance": {
    "name": "Finance & payments",
    "add": "Log exception",
    "title": "Reconciliation",
    "ref": "Transaction ID",
    "category": "Provider",
    "options": [
      "Razorpay",
      "PayU",
      "Wallet",
      "Bank"
    ],
    "amount": "Exception amount (₹)",
    "stages": [
      "Flagged",
      "Matching",
      "Pending sign-off",
      "Reconciled"
    ],
    "checks": [
      "Verify payment reference",
      "Compare ledger and provider",
      "Attach approval reference in note"
    ],
    "metric": "Open exposure",
    "example": [
      "TX-3471",
      "Bank",
      1890,
      [
        "Match failed recharge",
        "Check partner payout variance",
        "Review duplicate debit"
      ]
    ]
  },
  "store": {
    "name": "Astromall fulfillment",
    "add": "Add order",
    "title": "Order desk",
    "ref": "Order ID",
    "category": "Courier",
    "options": [
      "Delhivery",
      "Blue Dart",
      "India Post",
      "Other"
    ],
    "amount": "Order value (₹)",
    "stages": [
      "Received",
      "Packed",
      "In transit",
      "Delivered"
    ],
    "checks": [
      "Verify item and address",
      "Record tracking reference",
      "Confirm receipt"
    ],
    "metric": "In transit value",
    "example": [
      "ORD-701",
      "Delhivery",
      1299,
      [
        "Trace bracelet shipment",
        "Inspect puja kit return",
        "Dispatch replacement mala"
      ]
    ]
  },
  "sales": {
    "name": "Sales & conversion",
    "add": "Add inquiry",
    "title": "Sales pipeline",
    "ref": "Inquiry ID",
    "category": "Lead source",
    "options": [
      "App",
      "Web",
      "Referral",
      "Campaign"
    ],
    "amount": "Expected value (₹)",
    "stages": [
      "Inquiry",
      "Contacted",
      "Offer shared",
      "Won"
    ],
    "checks": [
      "Confirm contact consent",
      "Record client requirement",
      "Record paid order ID"
    ],
    "metric": "Open pipeline",
    "example": [
      "INQ-230",
      "App",
      3200,
      [
        "Gemstone inquiry",
        "Confirm puja booking",
        "Follow up on consultation package"
      ]
    ]
  },
  "marketing": {
    "name": "Marketing & growth",
    "add": "New campaign",
    "title": "Campaign calendar",
    "ref": "Campaign ID",
    "category": "Channel",
    "options": [
      "Push",
      "Email",
      "Social",
      "Creator"
    ],
    "amount": "Budget (₹)",
    "stages": [
      "Brief",
      "Creative",
      "Scheduled",
      "Launched"
    ],
    "checks": [
      "Confirm audience consent",
      "Approve creative and links",
      "Check delivery report"
    ],
    "metric": "Planned spend",
    "example": [
      "CMP-472",
      "Push",
      45000,
      [
        "Plan festival campaign",
        "Review launch assets",
        "Confirm creator publishing date"
      ]
    ]
  },
  "product": {
    "name": "Product & design",
    "add": "Log insight",
    "title": "Product backlog",
    "ref": "Feature ID",
    "category": "Journey",
    "options": [
      "Onboarding",
      "Wallet",
      "Consultation",
      "Store"
    ],
    "amount": "Affected users",
    "stages": [
      "Inbox",
      "Discovery",
      "Design",
      "Validated"
    ],
    "checks": [
      "Link supporting feedback",
      "Verify proposed experience",
      "Record validation outcome"
    ],
    "metric": "Reported impact",
    "example": [
      "UX-209",
      "Wallet",
      260,
      [
        "Analyze wallet drop-off",
        "Design callback experience",
        "Validate checkout changes"
      ]
    ]
  },
  "engineering": {
    "name": "Engineering & IT",
    "add": "Report issue",
    "title": "Incident desk",
    "ref": "Issue ID",
    "category": "Severity",
    "options": [
      "SEV 1",
      "SEV 2",
      "SEV 3",
      "SEV 4"
    ],
    "amount": "Users affected",
    "stages": [
      "Triage",
      "Investigating",
      "Mitigated",
      "Verified"
    ],
    "checks": [
      "Confirm reproduction or impact",
      "Record mitigation",
      "Verify recovery with monitoring"
    ],
    "metric": "Reported impact",
    "example": [
      "INC-108",
      "SEV 2",
      130,
      [
        "Investigate call drops",
        "Reproduce payment timeout",
        "Check access provisioning"
      ]
    ]
  },
  "data": {
    "name": "Data & analytics",
    "add": "New request",
    "title": "Reporting requests",
    "ref": "Report ID",
    "category": "Dataset",
    "options": [
      "Sessions",
      "Payments",
      "Users",
      "Marketing"
    ],
    "amount": "Rows reviewed",
    "stages": [
      "Requested",
      "Querying",
      "QA",
      "Delivered"
    ],
    "checks": [
      "Agree metric definition",
      "Validate totals and exclusions",
      "Share approved report reference"
    ],
    "metric": "Rows reviewed",
    "example": [
      "RPT-342",
      "Sessions",
      8700,
      [
        "Weekly consultation report",
        "Check retention data",
        "Define active user metric"
      ]
    ]
  },
  "people": {
    "name": "Human resources",
    "add": "Add candidate",
    "title": "Hiring pipeline",
    "ref": "Candidate ID",
    "category": "Role",
    "options": [
      "Customer support",
      "Astrologer",
      "Engineering",
      "Operations",
      "Marketing",
      "Finance",
      "Other"
    ],
    "amount": "Open positions",
    "stages": [
      "Applied",
      "Interview",
      "Offer",
      "Joined"
    ],
    "checks": [
      "Review application",
      "Record interviewer feedback",
      "Complete onboarding and access checks"
    ],
    "metric": "Positions filled",
    "example": [
      "CND-104",
      "Operations",
      1,
      [
        "Aarav Sharma",
        "Isha Kapoor",
        "Kiran Rao"
      ]
    ]
  },
  "leadership": {
    "name": "Business operations",
    "add": "New initiative",
    "title": "Initiative tracker",
    "ref": "Initiative ID",
    "category": "Health",
    "options": [
      "On track",
      "At risk",
      "Blocked"
    ],
    "amount": "Progress (%)",
    "stages": [
      "Proposed",
      "Planning",
      "Executing",
      "Delivered"
    ],
    "checks": [
      "Confirm decision owner",
      "Resolve dependent team blockers",
      "Review delivery outcome"
    ],
    "metric": "Mean progress",
    "example": [
      "INIT-54",
      "At risk",
      65,
      [
        "Resolve support backlog",
        "Review hiring capacity",
        "Launch quality review program"
      ]
    ]
  }
};

export const teamIds=Object.keys(desks) as TeamId[];
export const teamId=(d:string):d is TeamId=>Object.hasOwn(desks,d);
export const previewNames=["demo",...teamIds.map(id=>id==="people"?"hr":id)];
export function previewTeam(email:string) {
  const match=/^([a-z]+)@astrotalk\.test$/.exec(email);
  if(!match||!previewNames.includes(match[1]))return null;
  return match[1]==="hr"?"people":match[1];
}
export function employeeTeams(assigned:string[]):TeamId[] {
  // An administrator must resolve old multi-team assignments explicitly.
  return assigned.length===1 && teamId(assigned[0]) ? [assigned[0]] : [];
}
export function pickTeam(allowed:string[],requested:unknown,admin:boolean){
  if(!admin) return employeeTeams(allowed)[0];
  return typeof requested==="string"&&teamId(requested)&&allowed.includes(requested)?requested:undefined;
}
export const workSchema=z.object({
  id:z.string().uuid().optional(),version:z.number().int().nonnegative().optional(),
  title:z.string().trim().min(5).max(160),department:z.string(),workflow:z.string(),
  priority:z.enum(priorities),externalRef:z.string().trim().min(2).max(120),
  description:z.string().trim().min(10).max(2000),followUpAt:z.string().datetime({offset:true}).nullable(),
  assignment:z.enum(["claim","keep","release"]),
  details:z.object({category:z.string(),amount:z.number().min(0).max(1e10),stage:z.number().int().min(0).max(4),
    checks:z.array(z.boolean()).length(3),extra:z.string().trim().max(140),contact:z.string().trim().max(120)})
}).superRefine((v,ctx)=>{
  const team=departments.find(t=>t.id===v.department);
  function error(message:string){ctx.addIssue({code:"custom",message})}
  if(!team||!(team.workflows as readonly string[]).includes(v.workflow))return error("Select an available workflow.");
  const cfg=desks[team.id],d=v.details;
  if(!cfg.options.includes(d.category))error("Select a valid "+cfg.category);
  if(d.stage===3&&!d.checks.every(Boolean))error("Finish all three checks before closing.");
  if(d.stage===1&&team.id==="people"&&(!v.followUpAt||!d.contact))error("Set the interview time and interviewer.");
  if((team.id==="quality"||team.id==="leadership")&&d.amount>100)error("Use a percentage from 0 to 100.");
  if(v.id&&v.version===undefined)error("Refresh this record before editing.");
});
export type WorkInput=z.infer<typeof workSchema>;
export type Work=Omit<WorkInput,"assignment"|"id"|"version"> & {id:string;version:number;ownerId:string|null;owner:string|null;dueAt:string;createdAt:string;resolvedAt:string|null;caseNumber:number;history:string[]};
export function metrics(id:TeamId,items:Work[],now:number){
 const open=items.filter(r=>!r.resolvedAt),done=items.filter(r=>r.resolvedAt&&r.details.stage===3);
 const measured=id==="store"?open.filter(r=>r.details.stage===2):id==="people"||id==="astrologers"?done:id==="quality"||id==="data"||id==="leadership"?items:open;
 const sum=measured.reduce((n,r)=>n+r.details.amount,0);
 const value=["quality","leadership"].includes(id)?(measured.length?(sum/measured.length).toFixed(1)+"%":"—"):
   (desks[id].amount.includes("₹")?"₹":"") + sum.toLocaleString("en-IN",{maximumFractionDigits:2});
 const times=done.map(r=>Date.parse(r.resolvedAt!)-Date.parse(r.createdAt));
 return {value,open:open.length,overdue:open.filter(r=>Date.parse(r.dueAt)<now).length,
  due:open.filter(r=>r.followUpAt&&Date.parse(r.followUpAt)<=now).length,
  completed:done.length,average:times.length?(times.reduce((n,v)=>n+v,0)/times.length/3600000).toFixed(1)+" h":"—",
  onTime:done.length?Math.round(done.filter(r=>Date.parse(r.resolvedAt!)<=Date.parse(r.dueAt)).length/done.length*100)+"%":"—"};
}
export const customFields:Record<TeamId,[string,string]>={
 people:["Interviewer or buddy","Job opening / joining checklist"],support:["Assigned specialist","Session or recharge ID"],
 astrologers:["Reviewer","Languages and shift"],quality:["Reviewer","Policy or evidence reference"],
 finance:["Approver","Ledger or approval reference"],store:["Fulfillment contact","AWB / tracking number"],
 sales:["Sales owner","Consent and order reference"],marketing:["Campaign owner","Audience and launch plan"],
 product:["Product owner","Feedback or prototype link"],engineering:["Incident commander","Service and mitigation"],
 data:["Requester","Reporting period and validation"],leadership:["Sponsor","Dependency and decision needed"]
};
