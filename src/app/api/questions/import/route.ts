import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { createQuestion } from "@/lib/db";
import { normalizeImagePath } from "@/lib/skd-utils";
import type { OptionKey, QuestionCategory, TkpScores } from "@/types/skd";

function parseCsvRows(csvText: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
      i++;
    } else if (ch === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = cols[idx] ?? "";
    });
    return record;
  });
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const body = (await request.json()) as {
      format?: "json" | "csv";
      content?: string;
      questions?: Array<Record<string, unknown>>;
    };

    let items: Array<Record<string, unknown>> = [];

    if (Array.isArray(body.questions)) {
      items = body.questions;
    } else if (typeof body.content === "string") {
      if (body.format === "csv") {
        items = parseCsvRows(body.content);
      } else {
        const parsed = JSON.parse(body.content) as
          | Array<Record<string, unknown>>
          | { questions?: Array<Record<string, unknown>> };
        items = Array.isArray(parsed) ? parsed : (parsed.questions ?? []);
      }
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data soal valid untuk diimpor." },
        { status: 400 }
      );
    }

    let imported = 0;
    const errors: string[] = [];

    for (let idx = 0; idx < items.length; idx++) {
      const raw = items[idx];
      try {
        const category = String(
          raw.category ?? ""
        ).toUpperCase() as QuestionCategory;
        if (!["TWK", "TIU", "TKP"].includes(category)) {
          throw new Error("Kategori tidak valid");
        }
        const questionText = String(raw.question_text ?? "").trim();
        const optA = String(raw.option_a ?? "").trim();
        const optB = String(raw.option_b ?? "").trim();
        const optC = String(raw.option_c ?? "").trim();
        const optD = String(raw.option_d ?? "").trim();
        const optE = String(raw.option_e ?? "").trim();

        if (!questionText || !optA || !optB || !optC || !optD || !optE) {
          throw new Error("Teks soal atau opsi A–E kosong");
        }

        let tkpScores: TkpScores | null = null;
        let correctAnswer: OptionKey | null = null;

        if (category === "TKP") {
          if (typeof raw.tkp_scores === "string" && raw.tkp_scores.trim()) {
            tkpScores = JSON.parse(raw.tkp_scores) as TkpScores;
          } else if (raw.tkp_scores && typeof raw.tkp_scores === "object") {
            tkpScores = raw.tkp_scores as TkpScores;
          } else {
            tkpScores = { A: 5, B: 4, C: 3, D: 2, E: 1 };
          }
        } else {
          const ans = String(raw.correct_answer ?? "A").toUpperCase() as OptionKey;
          correctAnswer = ["A", "B", "C", "D", "E"].includes(ans) ? ans : "A";
        }

        await createQuestion({
          category,
          sub_topic: raw.sub_topic ? String(raw.sub_topic) : null,
          question_text: questionText,
          question_image_path: normalizeImagePath(raw.question_image_path),
          option_a: optA,
          option_b: optB,
          option_c: optC,
          option_d: optD,
          option_e: optE,
          correct_answer: correctAnswer,
          tkp_scores: tkpScores,
          explanation_text: raw.explanation_text
            ? String(raw.explanation_text)
            : null,
          explanation_image_path: normalizeImagePath(
            raw.explanation_image_path
          ),
        });
        imported++;
      } catch (e) {
        errors.push(
          `Baris ${idx + 1}: ${e instanceof Error ? e.message : "Format salah"}`
        );
      }
    }

    return NextResponse.json({ imported, errors });
  } catch (err) {
    console.error("Import error:", err);
    return NextResponse.json(
      { error: "Gagal memproses berkas impor." },
      { status: 400 }
    );
  }
}
