"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Camera,
  PlayCircle,
  Smartphone,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { InProgressBadge, PassBadge } from "@/components/StatusBadge";
import type { DashboardStats } from "@/types/skd";

interface DashboardResponse extends DashboardStats {
  lanScanUrls?: string[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as DashboardResponse & { error?: string };
        if (!res.ok) {
          throw new Error(json.error || "Gagal memuat data dashboard.");
        }
        return json;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader />

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {/* Hero / Primary Actions */}
        <section className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-center">
          <div>
            <h1 className="text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
              Ringkasan Persiapan SKD
            </h1>
            <p className="mt-1 text-[14px] leading-[20px] text-[#475569]">
              Simulasi CAT lokal berdasarkan bank soal buku cetak Anda · Ambang Batas TWK 65, TIU 80, TKP 166.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/scan" className="skd-btn-secondary">
              <Camera className="h-4 w-4" aria-hidden="true" />
              Scan Soal dari Buku
            </Link>
            <Link href="/tryout" className="skd-btn-primary">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              Mulai Tryout Baru
            </Link>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-[8px] border border-[#991B1B] bg-[#FEE2E2] p-4 text-[14px] font-medium text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {/* Active in-progress tryout banner */}
        {data?.inProgressSession && (
          <section className="mt-6 rounded-[8px] border border-[#1E40AF] bg-[#EFF6FF] p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <InProgressBadge />
                  <span className="text-[12px] font-semibold text-[#1E40AF]">
                    Progres tersimpan otomatis di Supabase
                  </span>
                </div>
                <p className="mt-1 text-[16px] font-semibold text-[#0F172A]">
                  {data.inProgressSession.session_name} (
                  {data.inProgressSession.question_count} soal)
                </p>
              </div>
              <Link
                href={`/tryout/${data.inProgressSession.id}`}
                className="skd-btn-primary shrink-0"
              >
                Lanjutkan Ujian
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}

        {/* 4 Stat Cards */}
        <section
          aria-label="Statistik Bank Soal dan Skor"
          className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          <div className="skd-card p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#475569]">
              Soal TWK
            </p>
            <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
              {loading ? "—" : data?.countsByCategory.TWK ?? 0}
            </p>
            <p className="mt-1 text-[12px] text-[#475569]">
              Target CAT BKN: 30 soal · PG 65
            </p>
          </div>

          <div className="skd-card p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#475569]">
              Soal TIU
            </p>
            <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
              {loading ? "—" : data?.countsByCategory.TIU ?? 0}
            </p>
            <p className="mt-1 text-[12px] text-[#475569]">
              Target CAT BKN: 35 soal · PG 80
            </p>
          </div>

          <div className="skd-card p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#475569]">
              Soal TKP
            </p>
            <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
              {loading ? "—" : data?.countsByCategory.TKP ?? 0}
            </p>
            <p className="mt-1 text-[12px] text-[#475569]">
              Target CAT BKN: 45 soal · PG 166
            </p>
          </div>

          <div className="skd-card p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#475569]">
              Rata-rata Skor
            </p>
            <p className="mt-2 text-[32px] font-bold leading-[40px] text-[#1E40AF]">
              {loading ? "—" : data?.averageScore ?? 0}
            </p>
            <p className="mt-1 text-[12px] text-[#475569]">
              {data
                ? `${data.passedSessions}/${data.totalCompletedSessions} sesi lulus`
                : "Memuat..."}
            </p>
          </div>
        </section>

        {/* Main lower grid: Riwayat Paket + Quick LAN Scanner Info */}
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="skd-card p-5 lg:col-span-8">
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
              <h2 className="text-[20px] font-semibold leading-[28px] text-[#0F172A]">
                Riwayat Tryout Terbaru
              </h2>
              <Link
                href="/riwayat"
                className="text-[14px] font-semibold text-[#1E40AF] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-[14px] text-[#475569]">
                Memuat riwayat tryout...
              </p>
            ) : !data || data.recentSessions.length === 0 ? (
              <div className="py-10 text-center">
                <BookOpen
                  className="mx-auto h-8 w-8 text-[#64748B]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-[14px] font-semibold text-[#0F172A]">
                  Belum ada sesi tryout
                </p>
                <p className="mt-1 text-[14px] text-[#475569]">
                  Mulai tryout pertama Anda menggunakan soal latihan awal atau hasil pindaian buku.
                </p>
                <div className="mt-4">
                  <Link href="/tryout" className="skd-btn-primary">
                    Mulai Tryout Sekarang
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] font-semibold uppercase text-[#475569]">
                      <th className="py-3 pr-4">Paket Tryout</th>
                      <th className="px-3 py-3">TWK</th>
                      <th className="px-3 py-3">TIU</th>
                      <th className="px-3 py-3">TKP</th>
                      <th className="px-3 py-3">Total</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="py-3 pl-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.recentSessions.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F8F9FA]">
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-[#0F172A]">
                            {s.session_name}
                          </div>
                          <div className="text-[12px] text-[#475569]">
                            {s.question_count} soal ·{" "}
                            {new Date(s.started_at).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-medium text-[#0F172A]">
                          {s.status === "COMPLETED" ? s.score_twk : "—"}
                        </td>
                        <td className="px-3 py-3 font-medium text-[#0F172A]">
                          {s.status === "COMPLETED" ? s.score_tiu : "—"}
                        </td>
                        <td className="px-3 py-3 font-medium text-[#0F172A]">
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
                              Ulasan
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside className="flex flex-col gap-4 lg:col-span-4">
            <div className="skd-card p-5">
              <div className="flex items-center gap-2">
                <Smartphone
                  className="h-5 w-5 text-[#1E40AF]"
                  aria-hidden="true"
                />
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  Akses Scanner dari HP
                </h2>
              </div>
              <p className="mt-2 text-[14px] leading-[20px] text-[#475569]">
                Setelah deploy ke Vercel (HTTPS), buka halaman{" "}
                <code className="rounded bg-[#F1F5F9] px-1 py-0.5">/scan</code>{" "}
                langsung dari browser HP. Untuk akses lokal lewat Wi-Fi:
              </p>
              <div className="mt-3 space-y-1.5">
                {data?.lanScanUrls && data.lanScanUrls.length > 0 ? (
                  data.lanScanUrls.map((url) => (
                    <div
                      key={url}
                      className="rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-2 font-mono text-[12px] text-[#0F172A]"
                    >
                      {url}
                    </div>
                  ))
                ) : (
                  <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-2 font-mono text-[12px] text-[#0F172A]">
                    https://domain-vercel-anda.vercel.app/scan
                  </div>
                )}
              </div>
              <p className="mt-3 text-[12px] leading-[16px] text-[#475569]">
                Pada Vercel (HTTPS), kamera belakang HP langsung aktif via browser. Jika menjalankan di LAN HTTP lokal, gunakan tombol{" "}
                <strong>Kamera HP / Galeri</strong>.
              </p>
            </div>

            <div className="skd-card p-5">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Kelola Bank Soal
              </h2>
              <p className="mt-1.5 text-[14px] leading-[20px] text-[#475569]">
                Total saat ini:{" "}
                <strong className="text-[#0F172A]">
                  {data?.totalQuestions ?? 0} soal
                </strong>{" "}
                tersimpan di database Supabase.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link href="/bank-soal" className="skd-btn-secondary w-full">
                  Buka Bank Soal
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

