import { desks, teamIds, type Work } from "../desks";
import { departmentById } from "../departments";
import { briefingData, departmentTools, preferences, defaults, requestSchema, localBrief } from "../copilot";

const now = Date.parse("2026-12-27T10:00:00Z");
const sample = {
  id:"private-id", title:"private-name", owner:"private-owner", ownerId:null,
  description:"private-notes", externalRef:"private-reference", department:"support",
  workflow:"Refund review", priority:"urgent", dueAt:new Date(now+3600000).toISOString(),
  details:{ category:"Chat", stage:1, amount:123456, checks:[true,false,false], extra:"private-extra", contact:"private-phone" },
} as unknown as Work;

test.each(teamIds)("ships a dedicated, usable tool and valid defaults for %s", team => {
  const settings = defaults(team);
  expect(preferences(team).parse(settings)).toEqual(settings);
  expect(departmentById(team)!.workflows).toContain(settings.workflow);
  expect(departmentTools[team].task).toBeTruthy();
  const data = briefingData(team,[],now,settings.hours);
  expect(localBrief(team,data,"Specialist")).toContain(departmentTools[team].review);
  expect(localBrief(team,data,"Draft")).toContain(departmentTools[team].draft);
  expect(data.stages.map(s=>s.name)).toEqual(desks[team].stages.slice(0,3));
});

test("summaries count only in-scope open records and never serialize private fields",()=>{
  const items = [sample,{...sample,department:"sales"},{...sample,workflow:"Consultation complaint"},
    {...sample,resolvedAt:"yesterday",details:{...sample.details,stage:3}}];
  const data = briefingData("support",items,now,4,"Refund review");
  expect(data).toMatchObject({open:1,completed:1,urgent:1,unassigned:1,soon:1,overdue:0});
  expect(data.stages[1].count).toBe(1);
  expect(JSON.stringify(data)).not.toMatch(/private-|123456/);
  expect(briefingData("support",[sample],now+3600001,4)).toMatchObject({soon:0,overdue:1});
});

test("rejects foreign workflows, unknown options and free text in model requests",()=>{
  const settings=defaults("sales");
  expect(preferences("people").safeParse(settings).success).toBe(false);
  expect(preferences("sales").safeParse({...settings,hours:-1}).success).toBe(false);
  const request={mode:"Draft",hours:4,language:"English",workflow:settings.workflow};
  expect(requestSchema("sales").safeParse(request).success).toBe(true);
  expect(requestSchema("sales").safeParse({...request, instructions:"private"}).success).toBe(false);
  expect(requestSchema("sales").safeParse({...request, workflow:"Refund review"}).success).toBe(false);
});
