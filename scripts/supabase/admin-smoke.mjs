import { chromium, expect as baseExpect } from "@playwright/test";
import dotenv from "dotenv";
dotenv.config({path:".env",quiet:true});
const password = process.env.CRM_PREVIEW_PASSWORD;
if (!password) throw Error("Enable local demo credentials first");
const browser = await chromium.launch({ headless:true, channel:process.env.SMOKE_BROWSER_CHANNEL });
const expect = baseExpect.configure({timeout:90000});
const url = "http://localhost:3000/en/astrotalk";
try {
  const page = await browser.newPage({viewport:{width:1360,height:980}});
  page.setDefaultTimeout(90000);
  const button = name => page.getByRole("button",{name});
  const link = name => page.getByRole("link",{name});
  const login = async name => {
    await page.getByLabel("Work email").fill(name+"@astrotalk.test");
    await page.getByLabel("Password",{exact:true}).fill(password);
    await button("Sign in").click();
    if(name==="demo")await expect(page.getByRole("heading",{name:"Choose your department"})).toBeVisible();
    else await expect(button("Today & AI helper")).toBeVisible();
  };
  const change = async grant => {
    await login("demo");
    await link("Admin panel").click();
    await page.getByLabel("Find employee").fill("hr@");
    await button(/hr@astrotalk.test/).click();
    const hr=page.getByLabel("Human resources",{exact:true});
    const finance = page.getByLabel("Finance & payments",{exact:true});
    await expect(grant?hr:finance).toBeChecked();
    await (grant?finance:hr).check();
    await expect(page.getByRole("radio",{checked:true})).toHaveCount(1);
    page.once("dialog",dialog=>dialog.accept());
    await button("Save access").click();
    await expect(page.getByRole("status").filter({hasText:"Access saved for hr@astrotalk.test"})).toBeVisible();
    if (grant && process.env.ADMIN_SCREENSHOT) await page.screenshot({path:process.env.ADMIN_SCREENSHOT, fullPage:true});
    await link("Department selection").click();
    await button("Sign out").click();
    await expect(page.getByLabel("Work email")).toBeVisible();
    await login("hr");
    await expect(page.locator("[data-team]")).toHaveCount(0);
    await expect(link("Admin panel")).toHaveCount(0);
    await expect(link("Department selection")).toHaveCount(0);
    await expect(button("Recruitment")).toHaveCount(grant?0:1);
    await page.goto(url+"?view=admin");
    await expect(page.getByRole("heading",{name:grant?"Reconciliation":"Hiring pipeline",exact:true})).toBeVisible();
    await expect(page.getByLabel("Find employee")).toHaveCount(0);
    await page.goto(url+"?department="+(grant?"people":"finance"));
    await expect(page.getByRole("heading",{name:grant?"Reconciliation":"Hiring pipeline",exact:true})).toBeVisible();
    await button("Sign out").click();
    await expect(page.getByLabel("Work email")).toBeVisible();
  };
  await page.goto(url,{timeout:300000});
  await change(true);
  console.log("Transferred HR to Finance. HR and admin pages stayed inaccessible.");
  await page.setViewportSize({width:390,height:844});
  await change(false);
  console.log("Admin revoked Finance on mobile, HR could no longer open it.");
} finally {
  await browser.close();
}
