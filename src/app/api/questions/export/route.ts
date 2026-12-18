import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { listQuestions } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") ?? "json").toLowerCase();
    const questions = await listQuestions();

    if (format === "csv") {
      const header = [
        "id",
        "category",
        "sub_topic",
        "question_text",
        "question_image_path",
        "option_a",
        "option_b",
        "option_c",
        "option_d",
        "option_e",
        "correct_answer",
        "tkp_scores",
        "explanation_text",
        "explanation_image_path",
        "created_at",
      ];
      const lines = [header.join(",")];
      for (const q of questions) {
        lines.push(
          [
            q.id,
            q.category,
            q.sub_topic,
            q.question_text,
            q.question_image_path,
            q.option_a,
            q.option_b,
            q.option_c,
            q.option_d,
            q.option_e,
            q.correct_answer,
            q.tkp_scores ? JSON.stringify(q.tkp_scores) : "",
            q.explanation_text,
            q.explanation_image_path,
            q.created_at,
          ]
            .map(escapeCsvCell)
            .join(",")
        );
      }

      return new NextResponse(lines.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="bank-soal-skd.csv"',
        },
      });
    }

    return new NextResponse(JSON.stringify({ questions }, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="bank-soal-skd.json"',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengekspor data." },
      { status: 500 }
    );
  }
}
