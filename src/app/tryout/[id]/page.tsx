"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  HelpCircle,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { QuestionImage } from "@/components/QuestionImage";
import { CategoryBadge } from "@/components/StatusBadge";
import { formatDurationHMS, OPTION_KEYS } from "@/lib/skd-utils";
import type { OptionKey, SessionQuestionView, TryoutSession } from "@/types/skd";

interface SessionDetailResponse {
  session: TryoutSession;
  questions: SessionQuestionView[];
}

export default function CatExamPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sessionId = Number(params.id);

  const [session, setSession] = useState<TryoutSession | null>(null);
  const [questions, setQuestions] = useState<SessionQuestionView[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveIndicator, setSaveIndicator] = useState<
    "IDLE" | "SAVING" | "SAVED" | "ERROR"
  >("IDLE");

  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [completing, setCompleting] = useState(false);
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/sessions/${sessionId}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(`/login?role=user&next=/tryout/${sessionId}`);
          return null;
        }
        if (!res.ok) throw new Error("Sesi tryout tidak ditemukan.");
        return (await res.json()) as SessionDetailResponse;
      })
      .then((data) => {
        if (!active || !data) return;
        if (data.session.status === "COMPLETED") {
          router.replace(`/hasil/${data.session.id}`);
          return;
        }
        setSession(data.session);
        setQuestions(data.questions);

        const startedMs = new Date(data.session.started_at).getTime();
        const elapsedSec = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
        const rem = Math.max(0, data.session.duration_seconds - elapsedSec);
        setRemainingSeconds(rem);
        setLoading(false);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat ujian.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [sessionId, router]);

  const handleCompleteSession = useCallback(async () => {
    if (completing) return;
    setCompleting(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/complete`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Gagal menyelesaikan ujian.");
      router.push(`/hasil/${sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan hasil.");
      setCompleting(false);
    }
  }, [completing, sessionId, router]);

  // Countdown timer synced to started_at
  useEffect(() => {
    if (!session || session.status === "COMPLETED" || loading) return;

    const interval = setInterval(() => {
      const startedMs = new Date(session.started_at).getTime();
      const elapsedSec = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
      const rem = Math.max(0, session.duration_seconds - elapsedSec);
      setRemainingSeconds(rem);

      if (rem <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void handleCompleteSession();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [session, loading, handleCompleteSession]);

  // Keyboard navigation (Left / Right arrow)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || finishModalOpen) return;
      if (e.key === "ArrowLeft") {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [questions.length, finishModalOpen]);

  const currentQuestion = questions[currentIndex] ?? null;

  const persistAnswer = async (
    questionId: number,
    patch: { userAnswer?: OptionKey | null; isDoubtful?: boolean }
  ) => {
    setSaveIndicator("SAVING");
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              user_answer:
                patch.userAnswer !== undefined ? patch.userAnswer : q.user_answer,
              is_doubtful:
                patch.isDoubtful !== undefined ? patch.isDoubtful : q.is_doubtful,
            }
          : q
      )
    );

    try {
      const res = await fetch(`/api/sessions/${sessionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          userAnswer: patch.userAnswer,
          isDoubtful: patch.isDoubtful,
        }),
      });
      if (!res.ok) throw new Error("Auto-save gagal");
      setSaveIndicator("SAVED");
    } catch {
      setSaveIndicator("ERROR");
    }
  };

  const summary = useMemo(() => {
    let answered = 0;
    let doubtful = 0;
    let empty = 0;
    for (const q of questions) {
      if (q.is_doubtful) doubtful++;
      if (q.user_answer) answered++;
      else empty++;
    }
    return { answered, doubtful, empty };
  }, [questions]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] text-[14px] text-[#475569]">
        Menyiapkan lembar ujian CAT...
      </div>
    );
  }

  if (error || !session || !currentQuestion) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] p-4 text-center">
        <p className="text-[16px] font-semibold text-[#991B1B]">
          {error || "Soal ujian tidak tersedia."}
        </p>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="skd-btn-secondary mt-4"
        >
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  const optionsMap: Array<{ key: OptionKey; text: string }> = [
    { key: "A", text: currentQuestion.option_a },
    { key: "B", text: currentQuestion.option_b },
    { key: "C", text: currentQuestion.option_c },
    { key: "D", text: currentQuestion.option_d },
    { key: "E", text: currentQuestion.option_e },
  ];

  const isTimeLow = remainingSeconds <= 300; // <= 5 minutes

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Sticky CAT Header (92px desktop, two-row friendly on mobile) */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex min-h-[72px] max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:min-h-[92px] lg:px-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-[16px] font-bold text-[#0F172A] lg:text-[20px]">
                {session.session_name}
              </h1>
              <CategoryBadge category={currentQuestion.category} />
            </div>
            <p className="mt-0.5 text-[12px] text-[#475569]">
              Soal {currentIndex + 1} dari {questions.length} ·{" "}
              {saveIndicator === "SAVING"
                ? "Menyimpan..."
                : saveIndicator === "ERROR"
                  ? "Gagal menyimpan otomatis"
                  : "Progres tersimpan otomatis"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              aria-live="polite"
              aria-label={`Sisa waktu ${formatDurationHMS(remainingSeconds)}`}
              className={`font-mono-timer rounded-[6px] border px-3 py-1.5 text-[20px] font-medium leading-[28px] lg:text-[22px] ${
                isTimeLow
                  ? "border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]"
                  : "border-[#CBD5E1] bg-[#F8F9FA] text-[#0F172A]"
              }`}
            >
              {formatDurationHMS(remainingSeconds)}
            </div>

            <button
              type="button"
              onClick={() => setFinishModalOpen(true)}
              className="skd-btn-primary"
            >
              Selesai Ujian
            </button>
          </div>
        </div>
      </header>

      {/* Main CAT split layout (1360px: ~879px + 24px gutter + 377px) */}
      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_377px]">
          {/* Left 70% Question Card */}
          <section className="skd-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-bold text-[#0F172A]">
                  Nomor {currentIndex + 1}
                </span>
                <CategoryBadge category={currentQuestion.category} />
                {currentQuestion.sub_topic && (
                  <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[12px] font-medium text-[#475569]">
                    {currentQuestion.sub_topic}
                  </span>
                )}
              </div>
              {currentQuestion.is_doubtful && (
                <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#FEF3C7] px-2.5 py-1 text-[12px] font-semibold text-[#92400E]">
                  <HelpCircle className="h-3.5 w-3.5" />
                  Ditandai Ragu-ragu
                </span>
              )}
            </div>

            {/* Question stem */}
            <div className="mt-5">
              <p className="whitespace-pre-line text-[16px] leading-[25.6px] text-[#0F172A] lg:text-[18px] lg:leading-[28.8px]">
                {currentQuestion.question_text}
              </p>

              {/* Image slot takes zero space when empty */}
              {currentQuestion.question_image_path && (
                <div className="mt-4">
                  <QuestionImage
                    src={currentQuestion.question_image_path}
                    alt={`Gambar soal nomor ${currentIndex + 1}`}
                    className="max-h-80 rounded-[6px] border border-[#E2E8F0] object-contain"
                  />
                </div>
              )}
            </div>

            {/* 5 Radio Options (min 56px, gap 8px, entire row clickable) */}
            <div
              role="radiogroup"
              aria-label={`Pilihan jawaban soal nomor ${currentIndex + 1}`}
              className="mt-6 flex flex-col gap-2"
            >
              {optionsMap.map((opt) => {
                const selected = currentQuestion.user_answer === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      void persistAnswer(currentQuestion.id, {
                        userAnswer: opt.key,
                      })
                    }
                    className={`flex min-h-[56px] w-full items-start gap-3 rounded-[6px] border px-4 py-3 text-left ${
                      selected
                        ? "border-[#1E40AF] bg-[#EFF6FF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF] hover:bg-[#F8F9FA]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-[#1E40AF] bg-[#1E40AF]"
                          : "border-[#64748B] bg-[#FFFFFF]"
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-[#FFFFFF]" />
                      )}
                    </span>
                    <span className="text-[15px] leading-[22px] text-[#0F172A] lg:text-[16px] lg:leading-[24px]">
                      <strong className="mr-2 font-semibold">{opt.key}.</strong>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Clear selection link if needed */}
            {currentQuestion.user_answer && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() =>
                    void persistAnswer(currentQuestion.id, { userAnswer: null })
                  }
                  className="text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] hover:underline"
                >
                  Kosongkan pilihan jawaban
                </button>
              </div>
            )}

            {/* Action bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="skd-btn-secondary"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void persistAnswer(currentQuestion.id, {
                      isDoubtful: !currentQuestion.is_doubtful,
                    })
                  }
                  className={`min-h-[44px] inline-flex items-center gap-2 rounded-[6px] border px-4 text-[14px] font-semibold ${
                    currentQuestion.is_doubtful
                      ? "border-[#92400E] bg-[#FEF3C7] text-[#92400E]"
                      : "border-[#64748B] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F1F5F9]"
                  }`}
                >
                  <Flag className="h-4 w-4" />
                  {currentQuestion.is_doubtful
                    ? "Hapus Tanda Ragu"
                    : "Tandai Ragu-ragu"}
                </button>
              </div>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) =>
                      Math.min(questions.length - 1, i + 1)
                    )
                  }
                  className="skd-btn-primary"
                >
                  Simpan & Lanjutkan
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setFinishModalOpen(true)}
                  className="skd-btn-primary"
                >
                  Selesai & Lihat Skor
                </button>
              )}
            </div>
          </section>

          {/* Right 30% Question Navigation Grid */}
          <aside className="skd-card h-fit p-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Navigasi Soal
              </h2>
              <span className="text-[12px] font-semibold text-[#475569]">
                {summary.answered}/{questions.length} dijawab
              </span>
            </div>

            {/* Grid: mobile max 6 cols with 44x44px touch target; desktop 10 cols x 28x28px cells, gap 4px */}
            <div
              role="navigation"
              aria-label="Nomor soal ujian"
              className="mt-4 grid grid-cols-6 gap-2 lg:grid-cols-10 lg:gap-[4px]"
            >
              {questions.map((q, idx) => {
                const isActive = idx === currentIndex;
                const isDoubt = q.is_doubtful;
                const isAnswered = Boolean(q.user_answer);

                let statusClass =
                  "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]";
                let statusText = "Belum dijawab";

                if (isDoubt) {
                  statusClass =
                    "border-[#D97706] bg-[#FEF3C7] text-[#92400E]";
                  statusText = isAnswered
                    ? "Dijawab & ditandai ragu-ragu"
                    : "Ditandai ragu-ragu";
                } else if (isAnswered) {
                  statusClass =
                    "border-[#166534] bg-[#DCFCE7] text-[#166534]";
                  statusText = "Sudah dijawab";
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Soal ${idx + 1}: ${statusText}${
                      isActive ? ", sedang aktif" : ""
                    }`}
                    className={`relative flex h-[44px] w-full flex-col items-center justify-center rounded-[4px] border text-[12px] font-semibold lg:h-[28px] lg:w-[28px] ${statusClass} ${
                      isActive
                        ? "outline outline-2 outline-[#1E40AF] outline-offset-1"
                        : ""
                    }`}
                  >
                    <span className="leading-none">{idx + 1}</span>
                    {isDoubt ? (
                      <span
                        aria-hidden="true"
                        className="text-[9px] font-bold leading-none"
                      >
                        ?
                      </span>
                    ) : isAnswered ? (
                      <Check
                        aria-hidden="true"
                        className="h-2.5 w-2.5 stroke-[3]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4 text-[12px] text-[#475569]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#166534] bg-[#DCFCE7] text-[10px] font-bold text-[#166534]">
                    ✓
                  </span>
                  Sudah dijawab
                </span>
                <strong className="text-[#0F172A]">{summary.answered}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#D97706] bg-[#FEF3C7] text-[10px] font-bold text-[#92400E]">
                    ?
                  </span>
                  Ragu-ragu
                </span>
                <strong className="text-[#0F172A]">{summary.doubtful}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#CBD5E1] bg-[#F1F5F9] text-[10px] text-[#475569]">
                    ·
                  </span>
                  Belum dijawab
                </span>
                <strong className="text-[#0F172A]">{summary.empty}</strong>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-block h-5 w-5 rounded border border-[#CBD5E1] bg-[#FFFFFF] outline outline-2 outline-[#1E40AF]" />
                <span>Soal yang sedang aktif</span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <ConfirmDialog
        open={finishModalOpen}
        title="Selesaikan Ujian Sekarang?"
        description={`Ringkasan progres Anda:\n• Sudah dijawab: ${summary.answered} soal\n• Ragu-ragu: ${summary.doubtful} soal\n• Belum dijawab: ${summary.empty} soal\n\nSetelah selesai, skor dan pembahasan akan langsung ditampilkan.`}
        confirmLabel="Ya, Selesai & Nilai"
        cancelLabel="Kembali Mengerjakan"
        busy={completing}
        onCancel={() => setFinishModalOpen(false)}
        onConfirm={() => void handleCompleteSession()}
      />
    </div>
  );
}

