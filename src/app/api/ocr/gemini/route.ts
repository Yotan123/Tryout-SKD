import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const body = (await request.json()) as {
      imageBase64?: string;
      mimeType?: string;
      apiKey?: string;
      mode?: "BOTH" | "QUESTION" | "EXPLANATION";
    };

    const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "API key Gemini belum diisi. Gunakan OCR Offline (Tesseract) atau masukkan Gemini API key Anda.",
        },
        { status: 400 }
      );
    }

    if (!body.imageBase64) {
      return NextResponse.json(
        { error: "Data gambar kosong." },
        { status: 400 }
      );
    }

    const base64Data = body.imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const mimeType = body.mimeType || "image/jpeg";
    const mode = body.mode || "BOTH";

    const instruction =
      mode === "EXPLANATION"
        ? `Baca foto halaman kunci jawaban/pembahasan buku SKD CPNS ini. Kembalikan HANYA JSON valid tanpa markdown dengan properti:
{
  "category": "TWK" | "TIU" | "TKP" | null,
  "correct_answer": "A" | "B" | "C" | "D" | "E" | null,
  "tkp_scores": {"A": 5, "B": 4, "C": 3, "D": 2, "E": 1} | null,
  "explanation_text": "teks pembahasan lengkap"
}`
        : `Baca foto halaman soal buku SKD CPNS ini. Kembalikan HANYA JSON valid tanpa markdown dengan properti:
{
  "category": "TWK" | "TIU" | "TKP" | null,
  "sub_topic": "sub topik singkat atau null",
  "question_text": "teks soal lengkap tanpa nomor urut",
  "option_a": "teks pilihan A tanpa huruf A.",
  "option_b": "teks pilihan B tanpa huruf B.",
  "option_c": "teks pilihan C tanpa huruf C.",
  "option_d": "teks pilihan D tanpa huruf D.",
  "option_e": "teks pilihan E tanpa huruf E.",
  "correct_answer": "A" | "B" | "C" | "D" | "E" | null,
  "tkp_scores": {"A": number, "B": number, "C": number, "D": number, "E": number} | null,
  "explanation_text": "teks pembahasan jika ada di foto, atau null"
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: instruction },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Gemini API gagal (${response.status}): ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawJson = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;

    return NextResponse.json({ parsed });
  } catch (err) {
    console.error("Gemini OCR error:", err);
    return NextResponse.json(
      { error: "Gagal memproses foto dengan Gemini Vision." },
      { status: 500 }
    );
  }
}

