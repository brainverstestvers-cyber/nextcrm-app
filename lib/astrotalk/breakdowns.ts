import { z } from "zod";
import { dateAt, day } from "./analytics";

export const dimensions = ["week","month","year","product","area","city","gender"] as const;
export const breakdownInput=z.object({
  team:z.string(),iso:z.enum(["INR","USD","EUR","CZK"]),dimension:z.enum(dimensions),
  from:z.iso.date(),to:z.iso.date(),filters:z.object({
    city:z.string().optional(),area:z.string().optional(),product:z.string().optional(),gender:z.string().optional()
  }),
}).refine(v=>v.from<=v.to && Date.parse(v.to)-Date.parse(v.from)<=1826*day);
export type Slice=z.infer<typeof breakdownInput>;
export const buckets=z.array(z.object({
  key:z.string(),caption:z.string().nullable(),sales:z.number(),paid:z.number(),units:z.number(),cancelled:z.number(),
}));
export type Bucket=z.infer<typeof buckets>[number];
export const upload=z.array(z.object({
  order_number:z.string().trim().min(1).max(160),area:z.string().trim().max(80),city:z.string().trim().max(80),
  gender:z.enum(["","Woman","Man","Non-binary","Other","Prefer not to say"]),
  self_reported:z.string().trim()
}).refine(v=>!v.gender||v.self_reported==="yes")).min(1).max(500)
  .refine(rows=>new Set(rows.map(r=>r.order_number)).size===rows.length);

export function isoWeek(date:string){
  const thursday=new Date(dateAt(date,4-(new Date(date).getUTCDay()||7)));
  const year=thursday.getUTCFullYear();
  const week=1+Math.floor((thursday.getTime()-Date.UTC(year,0,1))/(day*7));
  return year+"-W"+String(week).padStart(2,"0");
}
export function sampleBreakdown(input:Slice,today:string,span:number){
  const {dimension,filters}=input;
  const groups=new Map<string,Bucket>();
  const cities=["Delhi","Mumbai","Bengaluru","Pune","Delhi","Mumbai"];
  const areas=["Rohini","Bandra","Indiranagar","Kothrud","Saket","Andheri"];
  const genders=["Woman","Man","Woman","Non-binary","Unknown","Man","Prefer not to say"];
  const end=input.to<today?input.to:today;
  for(let date=input.from;date<=end;date=dateAt(date,1)){
    const offset=(Date.parse(date)-Date.parse(today))/day;
    const index=span*2-1+offset;
    const n=Math.floor(Date.parse(date)/day);
    const recent=offset> -span;
    for(let j=0;j<5;j++){
      const count=1+((index*7+j*3)%5+5)%5+(recent?[5,3,0,1,0]:[2,1,4,2,1])[j];
      const lost=(index+j)%4===0?1:0;
      for(let k=0;k<count+lost;k++){
        const location=(n+j*3+k)%cities.length;
        const fields={city:cities[location],area:areas[location],gender:genders[(n+j+k*2)%7],
          product:["Rose quartz bracelet","Rudraksha mala","Citrine pendant","Copper yantra","Amethyst ring"][j]+" · AT-10"+j};
        if(Object.entries(filters).some(([key,value])=>fields[key as keyof typeof fields]!==value))continue;
        const key=dimension==="year"?date.slice(0,4):dimension==="month"?date.slice(0,7):
          dimension==="week"?isoWeek(date):fields[dimension];
        const group=groups.get(key)??{key,caption:null,sales:0,units:0,paid:0,cancelled:0};
        if(k===count)group.cancelled++;
        else {group.paid++;group.units++;group.sales+=[699,999,1299,399,899][j]}
        groups.set(key,group);
      }
    }
  }
  return Array.from(groups.values()).filter(g=>!(filters.gender||dimension==="gender")||g.paid+g.cancelled>=5);
}
