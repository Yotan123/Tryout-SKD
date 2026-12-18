"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileWarning,
  PlayCircle,
  XCircle,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { QuestionImage } from "@/components/QuestionImage";
import {
  AnswerStatusBadge,
  CategoryBadge,
  PassBadge,
} from "@/components/StatusBadge";
import { evaluatePassStatus, OPTION_KEYS } from "@/lib/skd-utils";
import type { QuestionCategory, SessionQuestionView, TryoutSession } from "@/types/skd";

interface SessionDetailResponse {
  session: TryoutSession;
  questions: SessionQuestionView[];
}

type ReviewFilter = "ALL" | "WRONG_OR_LOW" | "CORRECT" | "EMPTY" | "DOUBTFUL";

export default function HasilTryoutPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sessionId = Number(params.id);

  const [data, setData] = useState<SessionDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>("ALL");
  const [catFilter, setCatFilter] = useState<QuestionCategory | "ALL">("ALL");

  useEffect(() => {
    let active = true;
    fetch(`/api/sessions/${sessionId}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(`/login?role=user&next=/hasil/${sessionId}`);
          return null;
        }
        if (!res.ok) throw new Error("Hasil tryout tidak ditemukan.");
        return (await res.json()) as SessionDetailResponse;
      })
      .then((json) => {
        if (active && json) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat hasil.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const passEval = useMemo(() => {
    if (!data) return null;
    const { session } = data;
    return evaluatePassStatus({
      mode: session.mode,
      scoreTwk: session.score_twk,
      scoreTiu: session.score_tiu,
      scoreTkp: session.score_tkp,
      twkCount: session.twk_count,
      tiuCount: session.tiu_count,
      tkpCount: session.tkp_count,
    });
  }, [data]);

  const filteredQuestions = useMemo(() => {
    if (!data) return [];
    return data.questions.filter((q) => {
      if (catFilter !== "ALL" && q.category !== catFilter) return false;
      if (filter === "EMPTY") return !q.user_answer;
      if (filter === "DOUBTFUL") return q.is_doubtful;
      if (filter === "CORRECT") {
        return q.category === "TKP" ? q.score_earned === 5 : q.score_earned === 5;
      }
      if (filter === "WRONG_OR_LOW") {
        return q.category === "TKP"
          ? q.score_earned < 5
          : q.score_earned === 0;
      }
      return true;
    });
  }, [data, filter, catFilter]);

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader />

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/riwayat"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#475569] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Riwayat
            </Link>
            <h1 className="mt-2 text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
              {data ? data.session.session_name : "Hasil & Pembahasan Tryout"}
            </h1>
            {data && (
              <p className="mt-1 text-[14px] text-[#475569]">
                {data.session.question_count} soal · Selesai pada{" "}
                {data.session.completed_at
                  ? new Date(data.session.completed_at).toLocaleString("id-ID")
                  : "-"}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data && <PassBadge passed={data.session.is_passed} />}
            <Link href="/tryout" className="skd-btn-primary">
              <PlayCircle className="h-4 w-4" />
              Latihan Lagi
            </Link>
          </div>
        </div>

        {loading && (
          <p className="py-12 text-center text-[14px] text-[#475569]">
            Memuat hasil dan pembahasan...
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-[8px] border border-[#991B1B] bg-[#FEE2E2] p-4 text-[14px] text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {data && passEval && (
          <>
            {/* Score Summary Cards (3 subtest + 1 Total) */}
            <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="skd-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase text-[#475569]">
                    TWK ({data.session.twk_count} soal)
                  </span>
                  {data.session.twk_count > 0 && (
                    <PassBadge passed={passEval.passedTwk} />
                  )}
                </div>
                <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                  {data.session.score_twk}
                </p>
                <p className="mt-1 text-[12px] text-[#475569]">
                  {data.session.twk_count > 0
                    ? `Ambang batas: ≥ ${passEval.thresholds.TWK} (Standar BKN 65)`
                    : "Tidak diujikan"}
                </p>
              </div>

              <div className="skd-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase text-[#475569]">
                    TIU ({data.session.tiu_count} soal)
                  </span>
                  {data.session.tiu_count > 0 && (
                    <PassBadge passed={passEval.passedTiu} />
                  )}
                </div>
                <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                  {data.session.score_tiu}
                </p>
                <p className="mt-1 text-[12px] text-[#475569]">
                  {data.session.tiu_count > 0
                    ? `Ambang batas: ≥ ${passEval.thresholds.TIU} (Standar BKN 80)`
                    : "Tidak diujikan"}
                </p>
              </div>

              <div className="skd-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase text-[#475569]">
                    TKP ({data.session.tkp_count} soal)
                  </span>
                  {data.session.tkp_count > 0 && (
                    <PassBadge passed={passEval.passedTkp} />
                  )}
                </div>
                <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                  {data.session.score_tkp}
                </p>
                <p className="mt-1 text-[12px] text-[#475569]">
                  {data.session.tkp_count > 0
                    ? `Ambang batas: ≥ ${passEval.thresholds.TKP} (Standar BKN 166)`
                    : "Tidak diujikan"}
                </p>
              </div>

              <div className="skd-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase text-[#475569]">
                    Total Skor
                  </span>
                  <PassBadge passed={data.session.is_passed} />
                </div>
                <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#1E40AF]">
                  {data.session.total_score}
                </p>
                <p className="mt-1 text-[12px] text-[#475569]">
                  Maksimal sesi ini: {data.session.question_count * 5} poin
                </p>
              </div>
            </section>

            {/* Filter controls for Review */}
            <section className="skd-card mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["ALL", "Semua Soal"],
                    ["WRONG_OR_LOW", "Salah / Skor < 5"],
                    ["CORRECT", "Benar / Skor 5"],
                    ["EMPTY", "Kosong"],
                    ["DOUBTFUL", "Ragu-ragu"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`min-h-[40px] rounded-[6px] border px-3 text-[13px] font-semibold ${
                      filter === key
                        ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF] text-[#475569]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="review-cat-filter"
                  className="text-[13px] font-semibold text-[#475569]"
                >
                  Kategori:
                </label>
                <select
                  id="review-cat-filter"
                  value={catFilter}
                  onChange={(e) =>
                    setCatFilter(e.target.value as QuestionCategory | "ALL")
                  }
                  className="skd-select !w-auto"
                >
                  <option value="ALL">Semua</option>
                  <option value="TWK">TWK</option>
                  <option value="TIU">TIU</option>
                  <option value="TKP">TKP</option>
                </select>
              </div>
            </section>

            {/* Review list */}
            <section className="mt-6 space-y-4">
              {filteredQuestions.length === 0 ? (
                <div className="skd-card p-8 text-center text-[14px] text-[#475569]">
                  Tidak ada soal pada filter ini.
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  const optMap: Record<string, string> = {
                    A: q.option_a,
                    B: q.option_b,
                    C: q.option_c,
                    D: q.option_d,
                    E: q.option_e,
                  };

                  return (
                    <article key={q.id} className="skd-card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-bold text-[#0F172A]">
                            Soal #{q.question_order}
                          </span>
                          <CategoryBadge category={q.category} />
                          {q.sub_topic && (
                            <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[12px] text-[#475569]">
                              {q.sub_topic}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {q.category === "TKP" ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[12px] font-semibold ${
                                q.score_earned >= 4
                                  ? "bg-[#DCFCE7] text-[#166534]"
                                  : q.score_earned >= 1
                                    ? "bg-[#FEF3C7] text-[#92400E]"
                                    : "bg-[#F1F5F9] text-[#475569]"
                              }`}
                            >
                              Skor TKP: +{q.score_earned}
                            </span>
                          ) : (
                            <AnswerStatusBadge
                              status={
                                !q.user_answer
                                  ? "EMPTY"
                                  : q.score_earned === 5
                                    ? "CORRECT"
                                    : "WRONG"
                              }
                            />
                          )}
                        </div>
                      </div>

                      {/* Two-column comparison (Desktop) */}
                      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Left: Soal + Jawaban Pengguna vs Kunci */}
                        <div className="space-y-3">
                          <p className="whitespace-pre-line text-[15px] leading-[24px] text-[#0F172A]">
                            {q.question_text}
                          </p>
                          {q.question_image_path && (
                            <QuestionImage
                              src={q.question_image_path}
                              alt={`Gambar soal ${q.question_order}`}
                              className="max-h-60 rounded border border-[#E2E8F0] object-contain"
                            />
                          )}

                          <div className="space-y-1.5">
                            {OPTION_KEYS.map((key) => {
                              const isUserPick = q.user_answer === key;
                              const isCorrectKey =
                                q.category !== "TKP" && q.correct_answer === key;
                              const tkpScore =
                                q.category === "TKP" ? q.tkp_scores?.[key] : null;

                              let boxClass =
                                "border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A]";
                              if (isCorrectKey || (q.category === "TKP" && tkpScore === 5)) {
                                boxClass =
                                  "border-[#166534] bg-[#DCFCE7] text-[#166534]";
                              } else if (isUserPick && q.category !== "TKP" && !isCorrectKey) {
                                boxClass =
                                  "border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]";
                              } else if (isUserPick) {
                                boxClass =
                                  "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]";
                              }

                              return (
                                <div
                                  key={key}
                                  className={`flex items-start justify-between gap-2 rounded-[6px] border px-3 py-2 text-[13px] ${boxClass}`}
                                >
                                  <div>
                                    <strong className="mr-1.5">{key}.</strong>
                                    {optMap[key]}
                                  </div>
                                  <div className="flex shrink-0 items-center gap-1.5 font-semibold">
                                    {q.category === "TKP" && tkpScore !== null && (
                                      <span>({tkpScore} poin)</span>
                                    )}
                                    {isUserPick && (
                                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[11px]">
                                        Jawaban Anda
                                      </span>
                                    )}
                                    {isCorrectKey && (
                                      <CheckCircle2 className="h-4 w-4" />
                                    )}
                                    {isUserPick &&
                                      q.category !== "TKP" &&
                                      !isCorrectKey && (
                                        <XCircle className="h-4 w-4" />
                                      )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Right: Pembahasan */}
                        <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-4">
                          <h3 className="text-[14px] font-semibold text-[#0F172A]">
                            Pembahasan
                          </h3>
                          {q.explanation_text || q.explanation_image_path ? (
                            <div className="mt-2 space-y-3">
                              {q.explanation_text && (
                                <p className="whitespace-pre-line text-[14px] leading-[22px] text-[#0F172A]">
                                  {q.explanation_text}
                                </p>
                              )}
                              {q.explanation_image_path && (
                                <QuestionImage
                                  src={q.explanation_image_path}
                                  alt={`Gambar pembahasan soal ${q.question_order}`}
                                  className="max-h-64 rounded border border-[#E2E8F0] object-contain"
                                />
                              )}
                            </div>
                          ) : (
                            <div className="mt-3 flex items-start gap-2 text-[13px] text-[#92400E]">
                              <FileWarning className="mt-0.5 h-4 w-4 shrink-0" />
                              <div>
                                <p className="font-semibold">
                                  Pembahasan belum tersedia untuk soal ini.
                                </p>
                                <Link
                                  href="/bank-soal"
                                  className="mt-1 inline-block font-semibold text-[#1E40AF] hover:underline"
                                >
                                  Lengkapi pembahasan di Bank Soal →
                                </Link>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

