import {teamBrief} from "@/actions/astrotalk/assistant";
import {readWork} from "@/actions/astrotalk/desk";
import {getOperationsStaff} from "@/lib/supabase/operations";
import {openAiHelper} from "@/lib/openai";
import type {Work} from "../desks";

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
