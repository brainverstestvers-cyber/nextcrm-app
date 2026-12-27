import {desks,metrics,pickTeam,previewTeam,teamIds,workSchema, type Work} from "@/lib/astrotalk/desks";
import {departments} from "@/lib/astrotalk/departments";

it("opens exactly one assigned team and reserves department switching for administrators",()=>{
 expect(pickTeam(["people"],"finance",false)).toBe("people");
 expect(pickTeam(["finance"],"people",false)).toBe("finance");
 expect(pickTeam([], "people",false)).toBeUndefined();
 expect(pickTeam(["people","sales"],"sales",false)).toBeUndefined();
 expect(pickTeam(["people","sales"],undefined,false)).toBeUndefined();
 expect(pickTeam(["people","sales"],"sales",true)).toBe("sales");
 expect(pickTeam(["people"],undefined,false)).toBe("people");
 expect(previewTeam("hr@astrotalk.test")).toBe("people");
 expect(previewTeam("hr@astrotalk.com")).toBeNull();
 expect(previewTeam("admin@astrotalk.test")).toBeNull();
});
it.each(teamIds)("validates %s workflow and gates completion",id=>{
 const d=desks[id], team=departments.find(t=>t.id===id)!;
 const input={department:id,title:"Example work",priority:"normal",workflow:team.workflows[0],description:"Schedule a work review",assignment:"claim",externalRef:"EXT-123",followUpAt:null,
   details:{contact:"",extra:"",amount:10,category:d.options[0],stage:3,checks:[true,true,true]}};
 expect(workSchema.safeParse(input).success).toBe(true);
 expect(workSchema.safeParse({...input,workflow:"Other team"}).success).toBe(false);
 expect(workSchema.safeParse({...input,details:{...input.details,checks:[true,false,true]}}).success).toBe(false);
 if(id==="people")expect(workSchema.safeParse({...input,details:{...input.details,stage:1}}).success).toBe(false);
 const when=(hours:number)=>new Date(hours*3600000).toISOString();
 const finished:Work={...workSchema.parse(input),id:"test",version:1,ownerId:null,owner:null,history:[],caseNumber:1,createdAt:when(0),resolvedAt:when(2),dueAt:when(3)};
 const open={...finished,resolvedAt:null,followUpAt:when(3)};
 expect(metrics(id,[finished,open],Date.parse(when(4)))).toMatchObject({open:1,completed:1,due:1,overdue:1,onTime:"100%",average:"2.0 h"});
});
