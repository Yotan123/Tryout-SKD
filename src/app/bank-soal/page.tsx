"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Download,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { QuestionFormModal } from "@/components/QuestionFormModal";
import { QuestionImage } from "@/components/QuestionImage";
import { CategoryBadge } from "@/components/StatusBadge";
import type { Question, QuestionCategory } from "@/types/skd";

type StatusFilter = "ALL" | "ATTEMPTED" | "UNATTEMPTED" | "OFTEN_WRONG";

export default function BankSoalPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<QuestionCategory | "ALL">("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);
  const [deleting, setDeleting] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "ALL") params.set("category", category);
      if (status !== "ALL") params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/questions?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/login?role=admin&next=/bank-soal");
        return;
      }
      const data = (await res.json()) as { questions?: Question[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memuat soal.");
      setQuestions(data.questions ?? []);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memuat data.",
      });
    } finally {
      setLoading(false);
    }
  }, [category, status, search, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadQuestions();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadQuestions]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/questions/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus soal.");
      setDeleteTarget(null);
      setMessage({ type: "success", text: `Soal #${deleteTarget.id} dihapus.` });
      await loadQuestions();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus soal.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleImportFile = async (file: File) => {
    setMessage(null);
    try {
      const content = await file.text();
      const format = file.name.toLowerCase().endsWith(".csv") ? "csv" : "json";
      const res = await fetch("/api/questions/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, content }),
      });
      const data = (await res.json()) as {
        imported?: number;
        errors?: string[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Gagal mengimpor file.");

      setMessage({
        type: "success",
        text: `Berhasil mengimpor ${data.imported ?? 0} soal.${
          data.errors && data.errors.length > 0
            ? ` (${data.errors.length} baris dilewati)`
            : ""
        }`,
      });
      await loadQuestions();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengimpor data.",
      });
    }
  };

  const handleSeedSamples = async () => {
    setMessage(null);
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "seed_starter" }),
    });
    const data = (await res.json()) as { inserted?: number };
    setMessage({
      type: "success",
      text: `${data.inserted ?? 0} soal latihan contoh berhasil ditambahkan.`,
    });
    await loadQuestions();
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader />

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
              Bank Soal SKD
            </h1>
            <p className="mt-1 text-[14px] text-[#475569]">
              Kelola soal hasil pindaian buku cetak atau tambah/impor secara manual.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingQuestion(null);
                setModalOpen(true);
              }}
              className="skd-btn-primary"
            >
              <Plus className="h-4 w-4" />
              Tambah Soal
            </button>
            <Link href="/scan" className="skd-btn-secondary">
              <Camera className="h-4 w-4" />
              Scan Buku
            </Link>
            <a
              href="/api/questions/export?format=json"
              className="skd-btn-secondary"
            >
              <Download className="h-4 w-4" />
              Export JSON
            </a>
            <a
              href="/api/questions/export?format=csv"
              className="skd-btn-secondary"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="skd-btn-secondary"
            >
              <Upload className="h-4 w-4" />
              Import JSON/CSV
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportFile(file);
                e.currentTarget.value = "";
              }}
            />
          </div>
        </div>

        {message && (
          <div
            role="status"
            className={`mt-5 rounded-[8px] border px-4 py-3 text-[14px] font-medium ${
              message.type === "success"
                ? "border-[#166534] bg-[#DCFCE7] text-[#166534]"
                : "border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Filter bar */}
        <section className="skd-card mt-6 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <label htmlFor="search-soal" className="skd-label">
                Cari Kata Kunci
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id="search-soal"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari teks soal, opsi, sub-topik, atau pembahasan..."
                  className="skd-input !pl-9"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="filter-cat" className="skd-label">
                Kategori
              </label>
              <select
                id="filter-cat"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as QuestionCategory | "ALL")
                }
                className="skd-select"
              >
                <option value="ALL">Semua Kategori</option>
                <option value="TWK">TWK</option>
                <option value="TIU">TIU</option>
                <option value="TKP">TKP</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="filter-status" className="skd-label">
                Status Latihan
              </label>
              <select
                id="filter-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
                className="skd-select"
              >
                <option value="ALL">Semua Status</option>
                <option value="UNATTEMPTED">Belum Dikerjakan</option>
                <option value="ATTEMPTED">Sudah Pernah Dikerjakan</option>
                <option value="OFTEN_WRONG">Sering Salah / Skor Rendah</option>
              </select>
            </div>
          </div>
        </section>

        {/* Question list */}
        <section className="mt-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] font-medium text-[#475569]">
              Menampilkan <strong className="text-[#0F172A]">{questions.length}</strong> soal
            </p>
            <button
              type="button"
              onClick={() => void handleSeedSamples()}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E40AF] hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Muat 15 Soal Latihan Contoh
            </button>
          </div>

          {loading ? (
            <div className="skd-card p-8 text-center text-[14px] text-[#475569]">
              Memuat bank soal...
            </div>
          ) : questions.length === 0 ? (
            <div className="skd-card p-10 text-center">
              <p className="text-[16px] font-semibold text-[#0F172A]">
                Tidak ada soal yang sesuai filter
              </p>
              <p className="mt-1 text-[14px] text-[#475569]">
                Coba ubah filter pencarian, tambah soal manual, atau scan dari buku Anda.
              </p>
            </div>
          ) : (
            questions.map((q) => (
              <article key={q.id} className="skd-card p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-bold text-[#475569]">
                        #{q.id}
                      </span>
                      <CategoryBadge category={q.category} />
                      {q.sub_topic && (
                        <span className="rounded-[6px] bg-[#F1F5F9] px-2 py-0.5 text-[12px] font-medium text-[#475569]">
                          {q.sub_topic}
                        </span>
                      )}
                      {q.is_sample === 1 && (
                        <span className="rounded-[6px] border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-semibold text-[#475569]">
                          Contoh Bawaan
                        </span>
                      )}
                      <span className="text-[12px] text-[#475569]">
                        · Dikerjakan {q.attempt_count ?? 0}×{" "}
                        {(q.wrong_count ?? 0) > 0
                          ? `(${q.wrong_count}× salah/rendah)`
                          : ""}
                      </span>
                    </div>

                    <p className="whitespace-pre-line text-[15px] leading-[24px] text-[#0F172A]">
                      {q.question_text}
                    </p>

                    {q.question_image_path && (
                      <QuestionImage
                        src={q.question_image_path}
                        alt={`Gambar soal #${q.id}`}
                        className="mt-2 max-h-48 rounded-[6px] border border-[#E2E8F0] object-contain"
                      />
                    )}

                    <div className="mt-2 grid grid-cols-1 gap-1.5 text-[13px] text-[#475569] sm:grid-cols-2">
                      <div>
                        <strong className="text-[#0F172A]">A.</strong> {q.option_a}
                      </div>
                      <div>
                        <strong className="text-[#0F172A]">B.</strong> {q.option_b}
                      </div>
                      <div>
                        <strong className="text-[#0F172A]">C.</strong> {q.option_c}
                      </div>
                      <div>
                        <strong className="text-[#0F172A]">D.</strong> {q.option_d}
                      </div>
                      <div>
                        <strong className="text-[#0F172A]">E.</strong> {q.option_e}
                      </div>
                    </div>

                    <div className="pt-1 text-[13px]">
                      {q.category === "TKP" && q.tkp_scores ? (
                        <span className="font-semibold text-[#166534]">
                          Bobot TKP: A:{q.tkp_scores.A} · B:{q.tkp_scores.B} · C:
                          {q.tkp_scores.C} · D:{q.tkp_scores.D} · E:{q.tkp_scores.E}
                        </span>
                      ) : (
                        <span className="font-semibold text-[#166534]">
                          Kunci Jawaban: {q.correct_answer}
                        </span>
                      )}
                      {q.explanation_text ? (
                        <span className="ml-3 text-[#475569]">
                          · Pembahasan tersedia
                        </span>
                      ) : (
                        <span className="ml-3 text-[#92400E]">
                          · Belum ada pembahasan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuestion(q);
                        setModalOpen(true);
                      }}
                      className="skd-btn-secondary !px-3"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(q)}
                      aria-label={`Hapus soal #${q.id}`}
                      className="skd-btn-danger !px-3"
                    >
                      <Trash2 className="h-4 w-4" />
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      {modalOpen && (
        <QuestionFormModal
          open={modalOpen}
          initialQuestion={editingQuestion}
          onClose={() => {
            setModalOpen(false);
            setEditingQuestion(null);
          }}
          onSaved={() => {
            setModalOpen(false);
            setEditingQuestion(null);
            setMessage({
              type: "success",
              text: editingQuestion
                ? `Soal #${editingQuestion.id} berhasil diperbarui.`
                : "Soal baru berhasil ditambahkan ke bank soal.",
            });
            void loadQuestions();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Soal dari Bank Soal?"
        description={`Soal #${deleteTarget?.id ?? ""} akan dihapus permanen dari database Supabase. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus Soal"
        variant="danger"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

