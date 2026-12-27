import { z } from "zod";

const id=z.string().uuid();
const text=z.string().trim().min(1).max(160);
const note=z.string().trim().max(4000).default("");
const day=z.string().date();
const money=z.coerce.number().min(0).max(99999999).multipleOf(.01);
export const shifts=["Online","Busy","Offline"] as const;
export const steps=["Sankalp pending","In progress","Dispatched","Completed"] as const;
export const stages=["New Inquiry","Birth Details Verified","Astrologer Matched","Paid / Scheduled","Consultation Done","Remedy Pitched","Repeat Client"];
const profile=z.object({
  name:text,relationship:text,dob:day,tob:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable(),place:text,
  latitude:z.coerce.number().min(-90).max(90).nullable(),longitude:z.coerce.number().min(-180).max(180).nullable(),
  accuracy:z.enum(["Exact","Approximate","Unknown"]),timezone:text,lagna:note,rashi:note,nakshatra:note,dasha:note,doshas:note,
  nextDashaChangeDate:day.nullable(),contactId:id.nullable()
});
const expert=z.object({name:text,specialty:text,languages:text,commission:z.coerce.number().min(0).max(100),shift:z.enum(shifts),userId:id.nullable()});
const booking=z.object({profileId:id,astrologerId:id,startsAt:z.string().datetime(),category:text,source:text,mode:text,fee:money});
const remedy=z.object({sessionId:id,title:text,fee:money,cost:money,sankalp:note,pandit:note,tracking:note});
export const commands=z.discriminatedUnion("action",[
  z.object({action:z.literal("profile"),data:profile}),
  z.object({action:z.literal("primary"),id}),
  z.object({action:z.literal("expert"),data:expert}),
  z.object({action:z.literal("shift"),id,shift:z.enum(shifts)}),
  z.object({action:z.literal("book"),data:booking}),
  z.object({action:z.literal("session"),id,status:z.enum(["In progress","Completed","Cancelled"]),summary:note,recommendations:note,followUpDate:day.nullable()}),
  z.object({action:z.literal("remedy"),data:remedy}),
  z.object({action:z.literal("move"),id,status:z.enum(steps),tracking:note,pandit:note,sankalp:note}),
  z.object({action:z.literal("invoice"),id,kind:z.enum(["consultation","remedy"]),rate:z.coerce.number().min(0).max(100)})
]);
export type Command=z.infer<typeof commands>;
export type Book={
  profiles:(z.infer<typeof profile>&{id:string;isPrimary:boolean})[];
  experts:(z.infer<typeof expert>&{id:string})[];
  sessions:(z.infer<typeof booking>&{id:string;commission:number;status:string;summary:string;recommendations:string;followUpDate:string|null;invoiceId?:string|null})[];
  orders:(z.infer<typeof remedy>&{id:string;status:string;invoiceId?:string|null})[];
};
export const payout=(s:Book["sessions"][number])=>s.status==="Completed"?Math.round(Number(s.fee)*Number(s.commission))/100:0;
export function validateChange(book:Book,c:Command){
  if(c.action==="book"){
    const data=c.data;
    if(!book.profiles.some(p=>p.id===data.profileId)||!book.experts.some(a=>a.id===data.astrologerId))throw Error("Select a chart and astrologer.");
    if(book.sessions.some(s=>s.astrologerId===data.astrologerId&&s.status!=="Cancelled"&&Date.parse(s.startsAt)===Date.parse(data.startsAt)))throw Error("This time slot is already booked.");
  }
  if(c.action==="session"){
    const row=book.sessions.find(s=>s.id===c.id);
    if(!row||!["Scheduled","In progress"].includes(row.status))throw Error("This session is closed.");
    if(c.status==="Completed"&&!c.summary)throw Error("Add a consultation summary.");
  }
  if(c.action==="remedy"&&!book.sessions.some(s=>s.id===c.data.sessionId&&s.status==="Completed"))throw Error("Complete the consultation first.");
}
