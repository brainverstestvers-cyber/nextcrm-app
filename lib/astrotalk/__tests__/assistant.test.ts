import {teamBrief} from "@/actions/astrotalk/assistant";
import {readWork} from "@/actions/astrotalk/desk";
import {getOperationsStaff} from "@/lib/supabase/operations";
import {openAiHelper} from "@/lib/openai";
import {desks, pickTeam, teamIds, type Work} from "../desks";
import {departmentById} from "../departments";
import {departmentTools} from "../copilot";

jest.mock("@/lib/openai",()=>({openAiHelper:jest.fn()}));
jest.mock("@/lib/supabase/operations",()=>({getOperationsStaff:jest.fn()}));
jest.mock("@/actions/astrotalk/desk",()=>({readWork:jest.fn()}));

const request={mode:"Specialist",workflow:"Platform incident",language:"Hindi",hours:4};
const create=jest.fn();
const database=process.env.DATABASE_URL;
beforeEach(()=>{
  jest.resetAllMocks();
  process.env.DATABASE_URL="mock";
  jest.mocked(getOperationsStaff).mockResolvedValue({id:"staff",role:"user",email:"private@example.org",departments:["engineering"]});
  jest.mocked(openAiHelper).mockResolvedValue({chat:{completions:{create}}} as unknown as NonNullable<Awaited<ReturnType<typeof openAiHelper>>>);
});
afterEach(()=>{
  if(database===undefined)delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL=database;
});

test.each(teamIds)("only %s can use its own workflow assistant",async team=>{
  const other=team==="support"?"finance":"support";
  const user={id:"staff",role:"manager" as const,email:"private@example.org",departments:[team]};
  expect(pickTeam([team],other,false)).toBe(team);
  expect(pickTeam([team,other],team,false)).toBeUndefined();
  expect(pickTeam([],team,false)).toBeUndefined();
  expect(pickTeam(teamIds,team,true)).toBe(team);
  jest.mocked(getOperationsStaff).mockResolvedValue(user);
  jest.mocked(readWork).mockResolvedValue([]);
  create.mockResolvedValue({choices:[{message:{content:"Review."}}]});
  await expect(teamBrief(other,{...request,workflow:undefined})).rejects.toThrow("Department access required");
  expect(readWork).not.toHaveBeenCalled();
  const workflow=departmentById(team)!.workflows[0];
  await teamBrief(team,{...request,workflow});
  expect(create).toHaveBeenCalledTimes(1);
  const prompt=create.mock.calls[0][0].messages[1].content;
  expect(prompt).toContain(departmentTools[team].task);
  expect(prompt).toContain(desks[team].name);
  expect(prompt).toContain(workflow);
  expect(prompt).not.toContain(departmentTools[other].task);
});

test("legacy multi-team accounts require a single assignment before requesting AI",async()=>{
  jest.mocked(getOperationsStaff).mockResolvedValue({id:"staff",role:"user",email:"a@example.org",departments:["engineering","finance"]});
  await expect(teamBrief("engineering",request)).rejects.toThrow("Department access required");
  expect(readWork).not.toHaveBeenCalled();
});

test("only sends trusted instructions and aggregate counts to the configured model",async()=>{
  jest.mocked(readWork).mockResolvedValue([{
    id:"private-id",title:"private-title",department:"engineering",workflow:"Platform incident",
    description:"private-notes",details:{checks:[false,false,false],stage:0,category:"SEV 1"},
    priority:"urgent",dueAt:"2026-01-01",
  } as Work]);
  create.mockResolvedValue({choices:[{message:{content:"Review impact."}}]});
  await expect(teamBrief("engineering",request)).resolves.toEqual("Review impact.");
  expect(readWork).toHaveBeenCalledWith("engineering");
  expect(openAiHelper).toHaveBeenCalledWith("staff");
  const [body]=create.mock.calls[0];
  expect(body.store).toBe(false);
  expect(body.messages[0].content).toContain("Hindi");
  expect(body.messages[1].content).toContain("incident coordination");
  expect(body.messages[1].content).toContain('"urgent":1');
  expect(JSON.stringify(body)).not.toContain("private");
});

test("access failures prevent model calls",async()=>{
  jest.mocked(readWork).mockRejectedValue(new Error("Department access required"));
  await expect(teamBrief("engineering",request)).rejects.toThrow("Department access required");
  expect(openAiHelper).not.toHaveBeenCalled();
  expect(create).not.toHaveBeenCalled();
});

test("a missing provider leaves the local plan available",async()=>{
  jest.mocked(readWork).mockResolvedValue([]);
  jest.mocked(openAiHelper).mockResolvedValue(null);
  await expect(teamBrief("engineering",request)).resolves.toBeNull();
  expect(create).not.toHaveBeenCalled();
});
