import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { saveSessionAnswer } from "@/lib/db";
import type { OptionKey } from "@/types/skd";

export async function POST(
  request: Request,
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

    const body = (await request.json()) as {
      questionId?: number;
      userAnswer?: OptionKey | null;
      isDoubtful?: boolean;
    };

    const questionId = Number(body.questionId);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json({ error: "ID soal tidak valid." }, { status: 400 });
    }

    const res = await saveSessionAnswer({
      sessionId,
      userId: auth.user.id,
      questionId,
      userAnswer: body.userAnswer,
      isDoubtful: body.isDoubtful,
    });

    return NextResponse.json(res);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Gagal menyimpan jawaban.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
