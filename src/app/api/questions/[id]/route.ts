import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { deleteQuestion, getQuestionById, updateQuestion } from "@/lib/db";
import type { OptionKey, QuestionCategory, TkpScores } from "@/types/skd";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const questionId = Number(id);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "ID soal tidak valid." },
        { status: 400 }
      );
    }

    const question = await getQuestionById(questionId);
    if (!question) {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ question });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat soal." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const questionId = Number(id);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "ID soal tidak valid." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updated = await updateQuestion(questionId, {
      category: body.category as QuestionCategory | undefined,
      sub_topic:
        body.sub_topic !== undefined
          ? (body.sub_topic as string | null)
          : undefined,
      question_text: body.question_text as string | undefined,
      question_image_path:
        body.question_image_path !== undefined
          ? (body.question_image_path as string | null)
          : undefined,
      option_a: body.option_a as string | undefined,
      option_b: body.option_b as string | undefined,
      option_c: body.option_c as string | undefined,
      option_d: body.option_d as string | undefined,
      option_e: body.option_e as string | undefined,
      correct_answer:
        body.correct_answer !== undefined
          ? (body.correct_answer as OptionKey | null)
          : undefined,
      tkp_scores:
        body.tkp_scores !== undefined
          ? (body.tkp_scores as TkpScores | null)
          : undefined,
      explanation_text:
        body.explanation_text !== undefined
          ? (body.explanation_text as string | null)
          : undefined,
      explanation_image_path:
        body.explanation_image_path !== undefined
          ? (body.explanation_image_path as string | null)
          : undefined,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ question: updated });
  } catch (err) {
    console.error("Question PATCH error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal memperbarui soal.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const questionId = Number(id);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "ID soal tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteQuestion(questionId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Soal tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus soal." },
      { status: 500 }
    );
  }
}
