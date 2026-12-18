"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PlayCircle, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { InProgressBadge, PassBadge } from "@/components/StatusBadge";
import type { TryoutSession } from "@/types/skd";

export default function RiwayatPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<TryoutSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<TryoutSession | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sessions", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login?role=user&next=/riwayat");
        return;
      }
      const data = (await res.json()) as { sessions?: TryoutSession[] };
      setSessions(data.sessions ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/sessions/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader />

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
              Riwayat Sesi Tryout
            </h1>
            <p className="mt-1 text-[14px] text-[#475569]">
              Pantau perkembangan skor TWK, TIU, TKP dan buka kembali pembahasan tiap paket.
            </p>
          </div>
          <Link href="/tryout" className="skd-btn-primary">
            <PlayCircle className="h-4 w-4" />
            Mulai Tryout Baru
          </Link>
        </div>

        <section className="skd-card mt-6 p-5">
          {loading ? (
            <p className="py-8 text-center text-[14px] text-[#475569]">
              Memuat riwayat tryout...
            </p>
          ) : sessions.length === 0 ? (
            <div className="skd-empty-box">
              <p>
                Belum ada riwayat tryout. Mulai sesi pertama untuk mencatat
                hasil dan kelulusan.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[12px] font-semibold uppercase text-[#475569]">
                    <th className="py-3 pr-4">Sesi</th>
                    <th className="px-3 py-3">Mode</th>
                    <th className="px-3 py-3">TWK</th>
                    <th className="px-3 py-3">TIU</th>
                    <th className="px-3 py-3">TKP</th>
                    <th className="px-3 py-3">Total</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {sessions.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F8F9FA]">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#0F172A]">
                          {s.session_name}
                        </div>
                        <div className="text-[12px] text-[#475569]">
                          {s.question_count} soal ·{" "}
                          {new Date(s.started_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[13px] text-[#475569]">
                        {s.mode === "FULL_SKD" ? "Simulasi SKD" : "Latihan Fokus"}
                      </td>
                      <td className="px-3 py-3 font-medium">
                        {s.status === "COMPLETED" ? s.score_twk : "—"}
                      </td>
                      <td className="px-3 py-3 font-medium">
                        {s.status === "COMPLETED" ? s.score_tiu : "—"}
                      </td>
                      <td className="px-3 py-3 font-medium">
                        {s.status === "COMPLETED" ? s.score_tkp : "—"}
                      </td>
                      <td className="px-3 py-3 font-bold text-[#0F172A]">
                        {s.status === "COMPLETED" ? s.total_score : "—"}
                      </td>
                      <td className="px-3 py-3">
                        {s.status === "IN_PROGRESS" ? (
                          <InProgressBadge />
                        ) : (
                          <PassBadge passed={s.is_passed} />
                        )}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-3">
                          {s.status === "IN_PROGRESS" ? (
                            <Link
                              href={`/tryout/${s.id}`}
                              className="font-semibold text-[#1E40AF] hover:underline"
                            >
                              Lanjutkan
                            </Link>
                          ) : (
                            <Link
                              href={`/hasil/${s.id}`}
                              className="font-semibold text-[#1E40AF] hover:underline"
                            >
                              Lihat Ulasan
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(s)}
                            aria-label={`Hapus sesi ${s.session_name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[#991B1B] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Riwayat Tryout?"
        description={`Riwayat "${deleteTarget?.session_name ?? ""}" beserta detail jawabannya akan dihapus. Soal di Bank Soal tetap aman.`}
        confirmLabel="Ya, Hapus"
        variant="danger"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

