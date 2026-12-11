"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { QuestionImage } from "@/components/QuestionImage";
import { OPTION_KEYS } from "@/lib/skd-utils";
import type { OptionKey, Question, QuestionCategory, TkpScores } from "@/types/skd";

interface QuestionFormModalProps {
  open: boolean;
  initialQuestion?: Question | null;
  onClose: () => void;
  onSaved: () => void;
}

const DEFAULT_TKP: TkpScores = { A: 5, B: 4, C: 3, D: 2, E: 1 };

export function QuestionFormModal({
  open,
  initialQuestion,
  onClose,
  onSaved,
}: QuestionFormModalProps) {
  const isEdit = Boolean(initialQuestion);
  const [category, setCategory] = useState<QuestionCategory>(
    initialQuestion?.category ?? "TWK"
  );
  const [subTopic, setSubTopic] = useState(initialQuestion?.sub_topic ?? "");
  const [questionText, setQuestionText] = useState(
    initialQuestion?.question_text ?? ""
  );
  const [optionA, setOptionA] = useState(initialQuestion?.option_a ?? "");
  const [optionB, setOptionB] = useState(initialQuestion?.option_b ?? "");
  const [optionC, setOptionC] = useState(initialQuestion?.option_c ?? "");
  const [optionD, setOptionD] = useState(initialQuestion?.option_d ?? "");
  const [optionE, setOptionE] = useState(initialQuestion?.option_e ?? "");
  const [correctAnswer, setCorrectAnswer] = useState<OptionKey>(
    initialQuestion?.correct_answer ?? "A"
  );
  const [tkpScores, setTkpScores] = useState<TkpScores>(
    initialQuestion?.tkp_scores ?? DEFAULT_TKP
  );
  const [explanationText, setExplanationText] = useState(
    initialQuestion?.explanation_text ?? ""
  );
  const [questionImagePath, setQuestionImagePath] = useState(
    initialQuestion?.question_image_path ?? ""
  );
  const [explanationImagePath, setExplanationImagePath] = useState(
    initialQuestion?.explanation_image_path ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleUploadImage = async (
    file: File,
    target: "question" | "explanation"
  ) => {
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { path?: string; error?: string };
      if (!res.ok || !data.path) {
        throw new Error(data.error || "Gagal mengunggah gambar.");
      }
      if (target === "question") {
        setQuestionImagePath(data.path);
      } else {
        setExplanationImagePath(data.path);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal unggah gambar.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        category,
        sub_topic: subTopic.trim() || null,
        question_text: questionText,
        question_image_path: questionImagePath || null,
        option_a: optionA,
        option_b: optionB,
        option_c: optionC,
        option_d: optionD,
        option_e: optionE,
        correct_answer: category === "TKP" ? null : correctAnswer,
        tkp_scores: category === "TKP" ? tkpScores : null,
        explanation_text: explanationText.trim() || null,
        explanation_image_path: explanationImagePath || null,
      };

      const res = await fetch(
        isEdit ? `/api/questions/${initialQuestion!.id}` : "/api/questions",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan soal.");
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan soal.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:py-8"
    >
      <div className="skd-card w-full max-w-[760px] p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <h2
            id="question-modal-title"
            className="text-[20px] font-semibold leading-[28px] text-[#0F172A]"
          >
            {isEdit ? `Edit Soal #${initialQuestion?.id}` : "Tambah Soal Manual"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-[6px] border border-[#991B1B] bg-[#FEE2E2] px-3 py-2.5 text-[14px] text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-category" className="skd-label">
                Kategori Tes
              </label>
              <select
                id="q-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as QuestionCategory)}
                className="skd-select"
              >
                <option value="TWK">TWK (Wawasan Kebangsaan)</option>
                <option value="TIU">TIU (Intelegensia Umum)</option>
                <option value="TKP">TKP (Karakteristik Pribadi)</option>
              </select>
            </div>
            <div>
              <label htmlFor="q-subtopic" className="skd-label">
                Sub-topik (Opsional)
              </label>
              <input
                id="q-subtopic"
                type="text"
                value={subTopic}
                onChange={(e) => setSubTopic(e.target.value)}
                placeholder="Misal: Pancasila, Silogisme, Pelayanan Publik"
                className="skd-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="q-text" className="skd-label">
              Teks Soal
            </label>
            <textarea
              id="q-text"
              rows={4}
              required
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ketik atau tempel teks soal..."
              className="skd-textarea"
            />
          </div>

          <div className="space-y-3 rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-3">
            <div>
              <label htmlFor="q-img-url" className="skd-label">
                Gambar Soal (Unggah atau Tempel Link Gambar / Google Drive)
              </label>
              <input
                id="q-img-url"
                type="text"
                value={questionImagePath}
                onChange={(e) => setQuestionImagePath(e.target.value)}
                placeholder="https://drive.google.com/file/d/.../view atau unggah di bawah"
                className="skd-input"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="q-img-upload"
                type="file"
                accept="image/*"
                aria-label="Unggah gambar soal"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadImage(file, "question");
                }}
                className="text-[13px] text-[#475569]"
              />
              {questionImagePath && (
                <button
                  type="button"
                  onClick={() => setQuestionImagePath("")}
                  className="text-[13px] font-semibold text-[#991B1B] hover:underline"
                >
                  Hapus Gambar
                </button>
              )}
            </div>
            {questionImagePath && (
              <QuestionImage
                src={questionImagePath}
                alt="Pratinjau gambar soal"
                className="mt-2 max-h-40 rounded border border-[#E2E8F0] object-contain"
              />
            )}
          </div>

          <div className="space-y-3">
            <span className="skd-label mb-0">Pilihan Jawaban (A–E)</span>
            {(
              [
                ["A", optionA, setOptionA],
                ["B", optionB, setOptionB],
                ["C", optionC, setOptionC],
                ["D", optionD, setOptionD],
                ["E", optionE, setOptionE],
              ] as const
            ).map(([letter, val, setter]) => (
              <div key={letter} className="flex items-start gap-2.5">
                <span className="mt-2.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#CBD5E1] bg-[#F8F9FA] text-[13px] font-bold text-[#0F172A]">
                  {letter}
                </span>
                <input
                  type="text"
                  required
                  aria-label={`Opsi ${letter}`}
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={`Teks pilihan ${letter}`}
                  className="skd-input"
                />
              </div>
            ))}
          </div>

          {category !== "TKP" ? (
            <div>
              <label htmlFor="q-correct" className="skd-label">
                Kunci Jawaban ({category})
              </label>
              <select
                id="q-correct"
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value as OptionKey)}
                className="skd-select max-w-[200px]"
              >
                {OPTION_KEYS.map((k) => (
                  <option key={k} value={k}>
                    Opsi {k} (+5 poin)
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <span className="skd-label">Bobot Skor TKP (1–5 per Opsi)</span>
              <div className="grid grid-cols-5 gap-2">
                {OPTION_KEYS.map((k) => (
                  <div key={k}>
                    <label
                      htmlFor={`tkp-${k}`}
                      className="mb-1 block text-[12px] font-semibold text-[#475569]"
                    >
                      Opsi {k}
                    </label>
                    <select
                      id={`tkp-${k}`}
                      value={tkpScores[k]}
                      onChange={(e) =>
                        setTkpScores((prev) => ({
                          ...prev,
                          [k]: Number(e.target.value),
                        }))
                      }
                      className="skd-select"
                    >
                      {[5, 4, 3, 2, 1].map((score) => (
                        <option key={score} value={score}>
                          {score}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="q-explanation" className="skd-label">
              Pembahasan (Opsional)
            </label>
            <textarea
              id="q-explanation"
              rows={3}
              value={explanationText}
              onChange={(e) => setExplanationText(e.target.value)}
              placeholder="Pembahasan singkat atau dari buku..."
              className="skd-textarea"
            />
          </div>

          <div className="space-y-3 rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-3">
            <div>
              <label htmlFor="e-img-url" className="skd-label">
                Gambar Pembahasan (Opsional — Unggah atau Link Google Drive)
              </label>
              <input
                id="e-img-url"
                type="text"
                value={explanationImagePath}
                onChange={(e) => setExplanationImagePath(e.target.value)}
                placeholder="https://drive.google.com/file/d/.../view atau unggah di bawah"
                className="skd-input"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="e-img-upload"
                type="file"
                accept="image/*"
                aria-label="Unggah gambar pembahasan"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadImage(file, "explanation");
                }}
                className="text-[13px] text-[#475569]"
              />
              {explanationImagePath && (
                <button
                  type="button"
                  onClick={() => setExplanationImagePath("")}
                  className="text-[13px] font-semibold text-[#991B1B] hover:underline"
                >
                  Hapus Gambar
                </button>
              )}
            </div>
            {explanationImagePath && (
              <QuestionImage
                src={explanationImagePath}
                alt="Pratinjau gambar pembahasan"
                className="mt-2 max-h-40 rounded border border-[#E2E8F0] object-contain"
              />
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="skd-btn-secondary"
            >
              Batal
            </button>
            <button type="submit" disabled={saving} className="skd-btn-primary">
              {saving ? "Menyimpan..." : "Simpan ke Database"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

