import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { createTryoutSession, listTryoutSessions } from "@/lib/db";
import type { QuestionCategory, SessionMode } from "@/types/skd";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const sessions = await listTryoutSessions(auth.user.id);
    return NextResponse.json({ sessions });
  } catch (err) {
    console.error("Sessions GET error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal memuat riwayat tryout.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const body = (await request.json()) as {
      session_name?: string;
      mode?: SessionMode;
      categories?: QuestionCategory[];
      question_count?: number;
      duration_minutes?: number;
      prioritize?: "RANDOM" | "UNATTEMPTED" | "WRONG";
    };

    const mode: SessionMode = body.mode === "FULL_SKD" ? "FULL_SKD" : "CUSTOM";
    const session = await createTryoutSession(
      {
        session_name: body.session_name,
        mode,
        categories: body.categories,
        question_count: body.question_count,
        duration_minutes: body.duration_minutes,
        prioritize: body.prioritize,
      },
      auth.user.id
    );

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memulai sesi tryout.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
