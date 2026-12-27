"use server";

import { previewTeam } from "@/lib/astrotalk/desks";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const key = "astrotalk-local-preview";
function signature(expiry: string) {
  return createHmac("sha256", process.env.CRM_PREVIEW_SECRET!).update(expiry).digest("hex");
}
const enabled = () => process.env.NODE_ENV === "development" && !!process.env.CRM_PREVIEW_SECRET && !!process.env.CRM_PREVIEW_PASSWORD;

export async function previewActive() {
  if (!enabled()) return null;
  const [team, expiry, mac] = ((await cookies()).get(key)?.value || "").split(".");
  return Number(expiry) > Date.now() && mac === signature(team+"."+expiry) ? team : null;
}

export async function previewLogin(form: FormData) {
  const team=previewTeam(String(form.get("email")).toLowerCase());
  const pass = Buffer.from(String(form.get("password")));
  const expected = Buffer.from(process.env.CRM_PREVIEW_PASSWORD || "");
  if (!enabled() || !team || pass.length !== expected.length || !timingSafeEqual(pass, expected))
    return { error: "Check your demo email and password." };
  const expiry = String(Date.now()+3600000);
  (await cookies()).set(key, team+"."+expiry+"."+signature(team+"."+expiry), {httpOnly:true, sameSite:"strict", maxAge:3600, path:"/"});
  return { error: "" };
}
export async function previewLogout() {
  (await cookies()).delete(key);
}
