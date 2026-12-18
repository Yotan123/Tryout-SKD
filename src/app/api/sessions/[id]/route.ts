import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { deleteTryoutSession, getSessionDetail } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const sessionId = Number(id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return NextResponse.json(
        { error: "ID sesi tidak valid." },
        { status: 400 }
      );
    }

    const detail = await getSessionDetail(sessionId, auth.user.id);
    if (!detail) {
      return NextResponse.json(
        { error: "Sesi tryout tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(detail);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat sesi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const sessionId = Number(id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return NextResponse.json(
        { error: "ID sesi tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteTryoutSession(sessionId, auth.user.id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Sesi tryout tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus sesi." },
      { status: 500 }
    );
  }
}
