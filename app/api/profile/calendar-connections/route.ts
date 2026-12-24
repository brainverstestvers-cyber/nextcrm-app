import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-server";
import { crmDb } from "@/lib/supabase/db";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const connections = await crmDb.calendarConnection.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      provider: true,
      accountEmail: true,
      scopeLevel: true,
      isActive: true,
      lastSyncedAt: true,
      lastSyncError: true,
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ connections });
}
