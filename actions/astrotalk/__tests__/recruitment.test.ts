/** @jest-environment node */
import {createHmac} from "node:crypto";
import {parseApplicants,extractApplication} from "@/lib/astrotalk/recruitment";
import {GET,POST} from "@/app/api/webhooks/linkedin/route";
import {ingest} from "@/lib/supabase/hiring";
jest.mock("@/lib/supabase/hiring",()=>({ingest:jest.fn(),intakeClient:jest.fn()}));
const payload={
 type:"EXPORT_JOB_APPLICATION",jobApplicationId:"urn:li:jobApplication:1",externalJobId:"CARE-01",appliedAt:1740991000000,
 questionResponses:{contactInformationQuestionResponses:{firstNameAnswer:{value:"Demo"},lastNameAnswer:{value:"Applicant"},emailAnswer:{value:"demo@example.test"}},
 resumeQuestionResponses:{resumeQuestionAnswer:{mediaUrl:"https://media.licdn.com/test"}}}
};
it("maps only recruitment fields and retains the full external application ID",()=>{
 const result=extractApplication({...payload,gender:"irrelevant"});
 expect(result.applicant).toMatchObject({email:"demo@example.test",name:"Demo Applicant",applicationId:payload.jobApplicationId});
 expect(result.applicant).not.toHaveProperty("gender");
 expect(result.media).toBe("https://media.licdn.com/test");
});
it("previews bulk imports without accepting duplicates or bad profile links",()=>{
 const rows=[["First name","Last name","Email","LinkedIn URL"],["Anu","M","ANU@example.test",""],["Anu","M","anu@example.test",""],["Sam","P","s@example.test","https://wrong.invalid/"]];
 const result=parseApplicants(rows,new Date().toISOString());
 expect(result.valid).toHaveLength(1);expect(result.errors).toHaveLength(2);
});
it("checks webhook authenticity before any writes",async()=>{
 process.env.LINKEDIN_APPLICATION_ID="test";
 process.env.LINKEDIN_CLIENT_SECRET="unit-only";
 const url="https://example.test/api/webhooks/linkedin?applicationId=test&challengeCode=example";
 const sign=(body:string)=>createHmac("sha256","unit-only").update(body).digest("hex");
 const response=await GET(new Request(url));
 expect(await response.json()).toEqual({challengeCode:"example",challengeResponse:sign("example")});
 const body=JSON.stringify({...payload,questionResponses:{...payload.questionResponses,resumeQuestionResponses:null}});
 expect((await POST(new Request(url,{method:"POST",body}))).status).toBe(401);
 expect(ingest).not.toHaveBeenCalled();
 expect((await POST(new Request(url,{method:"POST",body,headers:{"x-li-signature":"hmacsha256="+sign(body)}}))).status).toBe(200);
 expect(ingest).toHaveBeenCalledTimes(1);
});
