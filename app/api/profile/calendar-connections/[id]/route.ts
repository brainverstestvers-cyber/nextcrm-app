import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth-server";
import { crmDb } from "@/lib/supabase/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const connection = await crmDb.calendarConnection.findUnique({ where: { id } });
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await crmDb.calendarConnection.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
