import {chromium,expect as baseExpect} from "@playwright/test";
import dotenv from "dotenv";
dotenv.config({path:".env",quiet:true});
const password=process.env.CRM_PREVIEW_PASSWORD;
if(!password)throw Error("Local preview disabled");
const browser=await chromium.launch({channel:process.env.SMOKE_BROWSER_CHANNEL,headless:true});
const expect=baseExpect.configure({timeout:45000});
try {
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on("pageerror",e=>errors.push([page.url(),e.stack?.slice(0,350)??e.message]));
  page.setDefaultTimeout(60000);
  const button=name=>page.getByRole("button",{name,exact:true});
  const field=name=>["Work email","Password","Message draft","Compact cards"].includes(name)
    ?page.getByLabel(name,{exact:true}):page.getByRole("combobox",{name,exact:true});
  const url="http://127.0.0.1:"+(process.env.SMOKE_PORT||3000)+"/en/astrotalk";
  await page.goto(url,{timeout:240000});
  await field("Work email").fill("demo@astrotalk.test");
  await field("Password").fill(password);
  await button("Sign in").click();
  await expect(page.locator("[data-team]")).toHaveCount(12);
  const ids=await page.locator("[data-team]").evaluateAll(nodes=>nodes.map(n=>n.dataset.team));
  const tools=new Set();
  for(const team of ["support",...ids.filter(id=>id!=="support")]) {
    await page.locator("[data-team="+team+"]").click();
    await expect(page.locator(".board .work-card")).toHaveCount(5);
    await button("Today & AI helper").click();
    await expect(field("Brief type")).toHaveValue("Specialist");
    tools.add(await field("Brief type").locator("option:checked").innerText());
    await expect(page.locator(".daily .line")).toHaveCount(4);
    await page.getByRole("button",{name:/^Urgent ·/}).click();
    await expect(page.locator(".daily .line")).toHaveCount(1);
    await field("Workflow").selectOption({index:1});
    await expect(page.locator(".daily .line")).toHaveCount(2);
    await field("Brief type").selectOption("Draft");
    await expect(field("Message draft")).not.toHaveValue("");
    await field("Message draft").fill("Review only");
    await expect(button("Generate with AI")).toHaveCount(0);
    await button("Customize").click();
    await expect(field("New record priority")).toHaveValue("normal");
    if(team==="support"){
      await button("Department defaults").click();
      await field("New record priority").selectOption("high");
      await button("Save department defaults").click();
      await expect(page.getByRole("status").filter({hasText:"Department defaults saved"})).toBeVisible();
      await button("Just me").click();
      await expect(field("New record priority")).toHaveValue("high");
      await field("New record priority").selectOption("urgent");
      await field("Default workflow").selectOption("Refund review");
      await field("Open on").selectOption("assistant");
      await field("Default tool").selectOption("Handover");
      await field("Compact cards").check();
      await button("Save preferences").click();
      await expect(page.getByText("Personal settings saved.")).toBeVisible();
      await page.reload();
      await expect(field("Brief type")).toHaveValue("Handover");
      await button("New ticket").click();
      await expect(page.locator('dialog select[name="priority"]')).toHaveValue("urgent");
      await expect(page.locator('dialog select[name="workflow"]')).toHaveValue("Refund review");
      await page.keyboard.press("Escape");
      await page.setViewportSize({width:390,height:844});
      await button("Customize").click();
      await button("Use department defaults").click();
      await expect(field("New record priority")).toHaveValue("high");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      await page.setViewportSize({width:1440,height:960});
    }
    await page.waitForLoadState("load");
    await page.getByRole("link",{name:"Department selection"}).click();
    await expect(page.locator("[data-team]")).toHaveCount(12);
    await page.waitForLoadState("load");
  }
  expect(tools.size).toBe(12);
  expect(errors).toEqual([]);
  console.log("Passed 12 department tools, scoped queues, drafts, defaults, personal overrides, reset, reload and mobile width.");
} finally {await browser.close()}
