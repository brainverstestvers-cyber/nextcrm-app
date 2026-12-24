import { z } from "zod";

export const vacancySchema=z.object({
  code:z.string().trim().min(2).max(100).regex(/^[a-zA-Z0-9_:.\-]+$/),
  title:z.string().trim().min(2).max(120),
  requirements:z.string().trim().min(5).max(3000),
  openings:z.coerce.number().int().min(1).max(999)
});
export const candidateSchema=z.object({
  name:z.string().trim().min(1).max(120),email:z.string().trim().email().max(255).toLowerCase(),
  source:z.enum(["LinkedIn Apply Connect","LinkedIn Recruiter","Manual","Referral"]),
  profileUrl:z.string().url().max(600).regex(/^https:\/\/(?:[a-z]+\.)?linkedin\.com\//i).optional(),
  appliedAt:z.string().datetime({offset:true}),applicationId:z.string().max(500).optional()
});
export type Candidate=z.infer<typeof candidateSchema>;
export type Job=z.infer<typeof vacancySchema>&{id:string;active:boolean};
export type Recruitment={
 jobs:Job[];applicants:(Candidate&{id:string;caseId:string;jobId:string;stage:number;resumeName:string|null})[];
};
export function parseApplicants(rows:string[][],now:string){
 const header=rows.findIndex(row=>row.some(v=>/email/i.test(v)));
 if(header<0)throw Error("Please include an Email column.");
 const keys=rows[header].map(v=>v.toLowerCase().replace(/[^a-z]/g,""));
 const valid:Candidate[]=[],errors:string[]=[];
 const seen=new Set<string>();
 for(let i=0;i<rows.length;i++){
  const row=rows[i];
  if(i<=header||!row.some(Boolean))continue;
  const value=(...k:string[])=>row[keys.findIndex(key=>k.includes(key))]?.trim()||"";
  const name=value("name","fullname","applicantname","candidatename")||[value("firstname"),value("lastname")].join(" ").trim();
  const email=value("email","emailaddress","emailaddresses","primaryemail").toLowerCase();
  const applied=value("appliedat","applicationdate","dateapplied","applieddate");
  const result=candidateSchema.safeParse({name,email,source:"LinkedIn Recruiter",
   appliedAt:applied&&Number.isFinite(Date.parse(applied))?new Date(applied).toISOString():now,
   profileUrl:value("linkedinprofileurl","profileurl","linkedinurl","linkedinprofilelink")||undefined});
  if(!result.success)errors.push("Row "+(i+1)+" · check name, email or LinkedIn URL");
  else if(seen.has(email))errors.push("Row "+(i+1)+" · duplicate email");
  else {valid.push(result.data);seen.add(email)}
 }
 return {valid,errors};
}

export function extractApplication(body:unknown){
 const field=z.object({value:z.string()});
 const data=z.object({
   type:z.literal("EXPORT_JOB_APPLICATION"),externalJobId:z.string().min(2).max(100),
   jobApplicationId:z.string().min(1).max(500),appliedAt:z.number().int(),
   questionResponses:z.object({
    contactInformationQuestionResponses:z.object({firstNameAnswer:field,lastNameAnswer:field,emailAnswer:field}),
    resumeQuestionResponses:z.object({resumeQuestionAnswer:z.object({mediaUrl:z.string().url().optional()}).nullish()}).nullish()
   })
 }).parse(body);
 const answers=data.questionResponses.contactInformationQuestionResponses;
 const applicant=candidateSchema.parse({name:answers.firstNameAnswer.value+" "+answers.lastNameAnswer.value,
  email:answers.emailAnswer.value,source:"LinkedIn Apply Connect",appliedAt:new Date(data.appliedAt).toISOString(),applicationId:data.jobApplicationId});
 return {applicant,code:data.externalJobId,media:data.questionResponses.resumeQuestionResponses?.resumeQuestionAnswer?.mediaUrl};
}
