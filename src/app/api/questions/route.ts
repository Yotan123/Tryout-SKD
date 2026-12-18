import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import {
  createQuestion,
  deleteSampleQuestions,
  insertStarterQuestions,
  listQuestions,
} from "@/lib/db";
import type { OptionKey, QuestionCategory, TkpScores } from "@/types/skd";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const category = (searchParams.get("category") ?? "ALL") as
      | QuestionCategory
      | "ALL";
    const status = (searchParams.get("status") ?? "ALL") as
      | "ALL"
      | "ATTEMPTED"
      | "UNATTEMPTED"
      | "OFTEN_WRONG";
    const search = searchParams.get("search") ?? "";

    const questions = await listQuestions({ category, status, search });
    return NextResponse.json({ questions });
  } catch (err) {
    console.error("Questions GET error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal memuat daftar soal.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const body = (await request.json()) as Record<string, unknown>;

    if (body.action === "seed_starter") {
      const inserted = await insertStarterQuestions();
      return NextResponse.json({ inserted }, { status: 201 });
    }
    if (body.action === "clear_samples") {
      const deleted = await deleteSampleQuestions();
      return NextResponse.json({ deleted });
    }

    const category = String(body.category ?? "") as QuestionCategory;
    if (!["TWK", "TIU", "TKP"].includes(category)) {
      return NextResponse.json(
        { error: "Kategori harus TWK, TIU, atau TKP." },
        { status: 400 }
      );
    }

    const requiredFields = [
      ["question_text", "Teks soal"],
      ["option_a", "Opsi A"],
      ["option_b", "Opsi B"],
      ["option_c", "Opsi C"],
      ["option_d", "Opsi D"],
      ["option_e", "Opsi E"],
    ] as const;

    for (const [key, label] of requiredFields) {
      if (!String(body[key] ?? "").trim()) {
        return NextResponse.json(
          { error: `${label} wajib diisi.` },
          { status: 400 }
        );
      }
    }

    let correctAnswer: OptionKey | null = null;
    let tkpScores: TkpScores | null = null;

    if (category === "TKP") {
      const rawScores = body.tkp_scores as Partial<TkpScores> | undefined;
      const keys: OptionKey[] = ["A", "B", "C", "D", "E"];
      const normalized: TkpScores = { A: 5, B: 4, C: 3, D: 2, E: 1 };
      for (const k of keys) {
        const val = Number(rawScores?.[k]);
        if (!Number.isInteger(val) || val < 1 || val > 5) {
          return NextResponse.json(
            { error: `Bobot TKP untuk opsi ${k} harus angka 1 sampai 5.` },
            { status: 400 }
          );
        }
        normalized[k] = val;
      }
      tkpScores = normalized;
    } else {
      const ans = String(body.correct_answer ?? "").toUpperCase() as OptionKey;
      if (!["A", "B", "C", "D", "E"].includes(ans)) {
        return NextResponse.json(
          { error: "Kunci jawaban (A–E) wajib dipilih untuk soal TWK/TIU." },
          { status: 400 }
        );
      }
      correctAnswer = ans;
    }

    const created = await createQuestion({
      category,
      sub_topic: body.sub_topic ? String(body.sub_topic) : null,
      question_text: String(body.question_text),
      question_image_path: body.question_image_path
        ? String(body.question_image_path)
        : null,
      option_a: String(body.option_a),
      option_b: String(body.option_b),
      option_c: String(body.option_c),
      option_d: String(body.option_d),
      option_e: String(body.option_e),
      correct_answer: correctAnswer,
      tkp_scores: tkpScores,
      explanation_text: body.explanation_text
        ? String(body.explanation_text)
        : null,
      explanation_image_path: body.explanation_image_path
        ? String(body.explanation_image_path)
        : null,
    });

    return NextResponse.json({ question: created }, { status: 201 });
  } catch (err) {
    console.error("Questions POST error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan soal ke database.",
      },
      { status: 500 }
    );
  }
}
