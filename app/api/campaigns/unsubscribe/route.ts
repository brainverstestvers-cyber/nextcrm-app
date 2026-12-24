import { NextRequest, NextResponse } from "next/server";
import { crmDb } from "@/lib/supabase/db";
import { optOut } from "@/lib/campaigns/suppressed-address";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    return new NextResponse("Invalid unsubscribe link.", { status: 400 });
  }

  const send = await crmDb.crm_campaign_sends.findUnique({
    where: { unsubscribe_token: token },
  });

  if (!send) {
    return new NextResponse("Unsubscribe link not found.", { status: 404 });
  }

  await optOut(send);

  return new NextResponse(
    `<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:40px">
      <h2>You have been unsubscribed.</h2>
      <p>You will no longer receive emails from this campaign.</p>
    </body></html>`,
    { status: 200, headers: { "Content-Type": "text/html" } }
  );
}
