import {chromium,expect as baseExpect} from "@playwright/test";
import dotenv from "dotenv";
dotenv.config({path:".env",quiet:true});
const expect=baseExpect.configure({timeout:40000});
const password=process.env.CRM_PREVIEW_PASSWORD;
if(!password)throw Error("Local preview disabled");
const browser=await chromium.launch({headless:true,channel:process.env.SMOKE_BROWSER_CHANNEL});
try{
 const page=await browser.newPage({viewport:{width:1390,height:960}});
 page.setDefaultTimeout(60000);
 const url="http://localhost:3000/en/astrotalk";
 const errors=[];
 page.on("pageerror",error=>errors.push(error.message.slice(0,120)));
 async function login(name){
   if(page.url()==="about:blank")await page.goto(url,{waitUntil:"domcontentloaded",timeout:240000});
   await page.waitForLoadState("domcontentloaded");
   await page.getByLabel("Work email").fill(name+"@astrotalk.test");
   await page.getByLabel("Password",{exact:true}).fill(password);
   await page.getByRole("button",{name:"Sign in",exact:true}).click();
   if(name==="demo"){
     await expect(page.locator("[data-team]")).toHaveCount(12);
     await page.getByRole("link",{name:"Consultation desk"}).click();
   }else{
     await expect(page.getByRole("button",{name:"Today & AI helper"})).toBeVisible();
     await expect(page.locator("[data-team]")).toHaveCount(0);
     await expect(page.getByRole("link",{name:"Department selection"})).toHaveCount(0);
   }
 }
 async function logout(){
   await page.getByRole("button",{name:"Sign out"}).click();
   await expect(page.getByLabel("Work email")).toBeVisible();
   await page.waitForURL(url);
   await page.waitForLoadState("load");
 }
 try{
   await login("hr");
   const heading=page.getByRole("heading",{name:"Hiring pipeline",exact:true});
   await expect(heading).toBeVisible();
   await page.goto(url+"?department=finance&view=studio");
   await expect(heading).toBeVisible();
   await expect(page.getByText("Reconciliation",{exact:true})).toHaveCount(0);
   await page.getByRole("button",{name:"Add candidate"}).click();
   await page.getByLabel("Candidate name").fill("Test Candidate");
   await page.getByLabel("Candidate ID",{exact:true}).fill("CND-999");
   await page.getByLabel("Next step or outcome").fill("Review the role and arrange an interview.");
   await page.getByRole("button",{name:"Save changes"}).click();
   await expect(page.getByText("Test Candidate",{exact:true})).toBeVisible();
   await page.reload();
   await expect(page.getByText("Test Candidate",{exact:true})).toBeVisible();
   await page.getByRole("button",{name:"Recruitment",exact:true}).click();
   await expect(page.getByText("LinkedIn Apply Connect",{exact:true})).toBeVisible();
   await page.locator('input[type=file]').first().setInputFiles({name:"example.csv",mimeType:"text/csv",buffer:Buffer.from("Name,Email\nDemo Recruit,person@example.test\n")});
   await page.getByRole("button",{name:"Import 1 applicants"}).click();
   await expect(page.getByText("Demo Recruit",{exact:true})).toBeVisible();
   await page.getByRole("button",{name:"Today & AI helper"}).click();
   await expect(page.getByText("Interview prep",{exact:true})).toBeVisible();
   await page.getByRole("button",{name:"Performance"}).click();
   await expect(page.getByText("Open workload")).toBeVisible();
   await logout();
   console.log("Passed HR login, department isolation, candidate save, reload, performance, sign-out.");
   await login("finance");
   await expect(page.getByRole("heading",{name:"Reconciliation",exact:true})).toBeVisible();
   await expect(page.getByText("Test Candidate")).toHaveCount(0);
   await page.setViewportSize({width:390,height:850});
   await expect(page.getByRole("button",{name:"Log exception"})).toBeVisible();
   await logout();
   console.log("Passed Finance isolation and mobile navigation.");
   await login("demo");
   await expect(page.getByRole("heading",{name:"Workspace overview"})).toBeVisible();
   await page.getByRole("button",{name:"Remedies",exact:true}).click();
   await expect(page.getByText("Lakshmi puja")).toBeVisible();
   await logout();
   if(errors.length)throw Error(errors.join(" | "));
   console.log("Passed consultation demo login, remedies, logout.");
 }catch(e){
   console.error((await page.locator("body").innerText({timeout:2000}).catch(()=>"No response")).slice(0,360),errors);
   throw e;
 }
}finally{await browser.close()}
