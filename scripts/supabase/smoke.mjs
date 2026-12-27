import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const origin = process.env.SMOKE_APP_URL ?? "http://localhost:3000";
  const response = await page.goto(origin, { waitUntil: "domcontentloaded", timeout: 150000 });
  await expect(page).toHaveURL(new URL("/en/astrotalk",origin).toString());
  if (response?.status() !== 200) throw new Error(`Unexpected response: ${response?.status()}`);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled({ timeout: 30000 });
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  if(process.env.SMOKE_SCREENSHOT) await page.screenshot({path:process.env.SMOKE_SCREENSHOT.replace(".png","-desktop.png")});
  await page.getByRole("button", { name: "First time? Activate your employee account" }).click();
  await expect(page.getByRole("button", { name: "Activate account", exact: true })).toBeVisible();
  await expect(page.getByLabel("Password",{exact:true})).toHaveAttribute("minlength", "12");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: "Activate your account" })).toBeVisible();
  if (process.env.SMOKE_SCREENSHOT) await page.screenshot({ path: process.env.SMOKE_SCREENSHOT, fullPage: true });
  if (errors.length) throw new Error(errors.join("\n"));
  console.log("Passed: Supabase workspace returns HTTP 200; sign-in and activation render on desktop and mobile without page errors. No email was submitted.");
} finally { await browser.close(); }
