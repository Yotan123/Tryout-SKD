"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Clock, PlayCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import type { DashboardStats, QuestionCategory, SessionMode } from "@/types/skd";

export default function TryoutSetupPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [mode, setMode] = useState<SessionMode>("FULL_SKD");
  const [sessionName, setSessionName] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<QuestionCategory[]>([
    "TWK",
    "TIU",
    "TKP",
  ]);
  const [questionCount, setQuestionCount] = useState(20);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [prioritize, setPrioritize] = useState<
    "RANDOM" | "UNATTEMPTED" | "WRONG"
  >("RANDOM");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((res) => {
        if (res.status === 401) {
          router.replace("/login?role=user&next=/tryout");
          return null;
        }
        return res.json();
      })
      .then((data: DashboardStats | null) => {
        if (data) setStats(data);
      })
      .catch(() => null);
  }, [router]);

  const toggleCategory = (cat: QuestionCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "CUSTOM" && selectedCategories.length === 0) {
      setError("Pilih minimal satu kategori tes (TWK, TIU, atau TKP).");
      return;
    }

    setStarting(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          session_name: sessionName.trim() || undefined,
          categories: mode === "CUSTOM" ? selectedCategories : undefined,
          question_count: mode === "CUSTOM" ? questionCount : undefined,
          duration_minutes: mode === "CUSTOM" ? durationMinutes : undefined,
          prioritize,
        }),
      });
      const data = (await res.json()) as {
        session?: { id: number };
        error?: string;
      };
      if (!res.ok || !data.session) {
        throw new Error(data.error || "Gagal memulai sesi tryout.");
      }
      router.push(`/tryout/${data.session.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memulai tryout.");
      setStarting(false);
    }
  };

  const availableFull = stats
    ? Math.min(30, stats.countsByCategory.TWK) +
      Math.min(35, stats.countsByCategory.TIU) +
      Math.min(45, stats.countsByCategory.TKP)
    : 0;

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader />

      <main className="mx-auto max-w-[880px] px-4 py-6 sm:px-6 lg:py-8">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Ringkasan
          </Link>
          <h1 className="mt-2 text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
            Mulai Tryout CAT SKD
          </h1>
          <p className="mt-1 text-[14px] text-[#475569]">
            Pilih mode simulasi standar BKN atau latihan fokus per subtes.
          </p>
        </div>

        <form onSubmit={handleStart} className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[8px] border border-[#991B1B] bg-[#FEE2E2] p-4 text-[14px] font-medium text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Mode Selection */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("FULL_SKD")}
              className={`skd-card p-5 text-left ${
                mode === "FULL_SKD"
                  ? "border-[#1E40AF] bg-[#EFF6FF] ring-1 ring-[#1E40AF]"
                  : "hover:bg-[#F8F9FA]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-semibold text-[#0F172A]">
                  Simulasi Penuh (Standar BKN)
                </span>
                <span className="rounded bg-[#FFFFFF] px-2 py-0.5 text-[12px] font-semibold text-[#1E40AF] border border-[#CBD5E1]">
                  100 Menit
                </span>
              </div>
              <p className="mt-2 text-[14px] leading-[20px] text-[#475569]">
                Target 110 soal (30 TWK, 35 TIU, 45 TKP). Jika bank soal Anda masih di bawah 110, seluruh soal yang tersedia akan dimasukkan.
              </p>
              <p className="mt-3 text-[12px] font-semibold text-[#0F172A]">
                Tersedia di bank soal:{" "}
                {stats ? `${availableFull} / 110 soal` : "Memuat..."}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("CUSTOM")}
              className={`skd-card p-5 text-left ${
                mode === "CUSTOM"
                  ? "border-[#1E40AF] bg-[#EFF6FF] ring-1 ring-[#1E40AF]"
                  : "hover:bg-[#F8F9FA]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-semibold text-[#0F172A]">
                  Latihan Fokus / Custom
                </span>
                <span className="rounded bg-[#FFFFFF] px-2 py-0.5 text-[12px] font-semibold text-[#475569] border border-[#CBD5E1]">
                  Fleksibel
                </span>
              </div>
              <p className="mt-2 text-[14px] leading-[20px] text-[#475569]">
                Atur kategori tertentu (misal khusus TIU), jumlah soal, serta batas waktu sesuai target belajar Anda hari ini.
              </p>
              <p className="mt-3 text-[12px] font-semibold text-[#0F172A]">
                Total bank soal: {stats ? `${stats.totalQuestions} soal` : "Memuat..."}
              </p>
            </button>
          </section>

          {/* Configuration Card */}
          <section className="skd-card space-y-4 p-5">
            <div>
              <label htmlFor="session-name" className="skd-label">
                Nama Paket / Sesi (Opsional)
              </label>
              <input
                id="session-name"
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                placeholder={
                  mode === "FULL_SKD"
                    ? "Misal: Tryout SKD Paket 1 - Buku Drilling"
                    : "Misal: Latihan Fokus TIU Deret & Silogisme"
                }
                className="skd-input"
              />
            </div>

            {mode === "CUSTOM" && (
              <>
                <div>
                  <span className="skd-label">Pilih Kategori Soal</span>
                  <div className="flex flex-wrap gap-2">
                    {(["TWK", "TIU", "TKP"] as const).map((cat) => {
                      const active = selectedCategories.includes(cat);
                      const count = stats?.countsByCategory[cat] ?? 0;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`min-h-[44px] rounded-[6px] border px-4 text-[14px] font-semibold ${
                            active
                              ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
                              : "border-[#CBD5E1] bg-[#FFFFFF] text-[#475569]"
                          }`}
                        >
                          {cat} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="q-count" className="skd-label">
                      Jumlah Soal Maksimal
                    </label>
                    <input
                      id="q-count"
                      type="number"
                      min={1}
                      max={200}
                      value={questionCount}
                      onChange={(e) =>
                        setQuestionCount(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="skd-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-duration" className="skd-label">
                      Durasi Waktu (Menit)
                    </label>
                    <input
                      id="q-duration"
                      type="number"
                      min={1}
                      max={180}
                      value={durationMinutes}
                      onChange={(e) =>
                        setDurationMinutes(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="skd-input"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="q-priority" className="skd-label">
                Prioritas Pemilihan Soal
              </label>
              <select
                id="q-priority"
                value={prioritize}
                onChange={(e) =>
                  setPrioritize(
                    e.target.value as "RANDOM" | "UNATTEMPTED" | "WRONG"
                  )
                }
                className="skd-select"
              >
                <option value="RANDOM">Acak dari Bank Soal</option>
                <option value="UNATTEMPTED">
                  Utamakan yang Belum Pernah Dikerjakan
                </option>
                <option value="WRONG">
                  Utamakan yang Sering Salah / Skor Rendah
                </option>
              </select>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] text-[#475569]">
              <Clock className="h-4 w-4" />
              <span>
                Jawaban disimpan otomatis ke Supabase setiap kali Anda memilih opsi.
              </span>
            </div>
            <button
              type="submit"
              disabled={starting || (stats?.totalQuestions ?? 0) === 0}
              className="skd-btn-primary"
            >
              <PlayCircle className="h-4 w-4" />
              {starting ? "Menyiapkan Soal..." : "Mulai Kerjakan Sekarang"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

