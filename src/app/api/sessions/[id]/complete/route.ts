import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { completeTryoutSession } from "@/lib/db";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const sessionId = Number(id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return NextResponse.json({ error: "ID sesi tidak valid." }, { status: 400 });
    }

    const session = await completeTryoutSession(sessionId, auth.user.id);
    return NextResponse.json({ session });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Gagal menyelesaikan sesi tryout.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
