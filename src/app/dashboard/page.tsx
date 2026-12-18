"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Camera, History, PlayCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { StatProgressBar } from "@/components/StatProgressBar";
import { InProgressBadge, PassBadge } from "@/components/StatusBadge";
import type { AuthUser, DashboardStats } from "@/types/skd";

interface DashboardResponse extends DashboardStats {
  user?: AuthUser;
}

export default function UserDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login?role=user&next=/dashboard");
          return null;
        }
        const json = (await res.json()) as DashboardResponse & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Gagal memuat data dashboard.");
        }
        return json;
      })
      .then((json) => {
        if (active && json) {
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
  }, [router]);

  const isAdmin = data?.user?.role === "admin";
  const twkCount = data?.countsByCategory.TWK ?? 0;
  const tiuCount = data?.countsByCategory.TIU ?? 0;
  const tkpCount = data?.countsByCategory.TKP ?? 0;

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader initialUser={data?.user} />

      <main className="mx-auto max-w-[1360px] px-4 pb-10 sm:px-6 lg:px-10">
        {/* Hero & Aksi Utama */}
        <section className="flex flex-col justify-between gap-4 pb-6 pt-8 md:flex-row md:items-center">
          <div>
            <h1 className="text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
              Ringkasan
            </h1>
            <p className="mt-1 text-[14px] leading-[20px] text-[#475569]">
              {data?.user ? `${data.user.full_name} · ` : ""}
              Mulai tryout CAT SKD dan pantau progres kelulusan Anda.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {isAdmin ? (
              <Link href="/scan" className="skd-btn-secondary">
                <Camera className="h-4 w-4" aria-hidden="true" />
                Scan Soal dari Buku
              </Link>
            ) : (
              <Link href="/riwayat" className="skd-btn-secondary">
                <History className="h-4 w-4" aria-hidden="true" />
                Riwayat Tryout
              </Link>
            )}
            <Link href="/tryout" className="skd-btn-primary">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              Mulai Tryout Baru
            </Link>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-[8px] border border-[#991B1B] bg-[#FEE2E2] p-4 text-[14px] font-medium text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {data?.inProgressSession && (
          <section className="mb-6 rounded-[8px] border border-[#1E40AF] bg-[#EFF6FF] p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <InProgressBadge />
                  <span className="text-[12px] font-semibold text-[#1E40AF]">
                    Progres tersimpan otomatis ke akun Anda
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

        {/* Grid 4 Kartu Statistik */}
        <section
          aria-label="Statistik Soal dan Skor"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Soal TWK
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {loading ? "—" : twkCount}
              </p>
              <p className="mt-1 text-[12px] leading-[16px] text-[#475569]">
                Minimal 30 untuk 1 paket
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={twkCount} target={30} />
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Soal TIU
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {loading ? "—" : tiuCount}
              </p>
              <p className="mt-1 text-[12px] leading-[16px] text-[#475569]">
                Minimal 35 untuk 1 paket
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={tiuCount} target={35} />
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Soal TKP
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {loading ? "—" : tkpCount}
              </p>
              <p className="mt-1 text-[12px] leading-[16px] text-[#475569]">
                Minimal 45 untuk 1 paket
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={tkpCount} target={45} />
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Rata-rata Skor
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {loading ? "—" : data?.averageScore ?? 0}
              </p>
              <p className="mt-1 text-[12px] leading-[16px] text-[#475569]">
                {loading
                  ? "Memuat..."
                  : data && data.totalCompletedSessions > 0
                    ? `${data.passedSessions}/${data.totalCompletedSessions} sesi lulus`
                    : "Belum ada sesi selesai"}
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={0} target={1} neutralOnly />
            </div>
          </div>
        </section>

        {/* Kartu Riwayat Tryout */}
        <section className="skd-card mt-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <h2 className="text-[18px] font-semibold leading-[24px] text-[#0F172A]">
              Riwayat Tryout
            </h2>
            <Link
              href="/riwayat"
              className="text-[14px] font-semibold leading-[20px] text-[#1E40AF] hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          <div className="p-5">
            {loading ? (
              <p className="py-6 text-center text-[14px] text-[#475569]">
                Memuat riwayat tryout...
              </p>
            ) : !data || data.recentSessions.length === 0 ? (
              <div className="skd-empty-box">
                <p>
                  Belum ada riwayat tryout. Mulai sesi pertama untuk mencatat
                  hasil dan kelulusan.
                </p>
                <div className="mt-4">
                  <Link href="/tryout" className="skd-btn-primary">
                    <PlayCircle className="h-4 w-4" aria-hidden="true" />
                    Mulai Tryout Baru
                  </Link>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[12px] font-semibold uppercase text-[#475569]">
                      <th className="py-3 pr-4">Tanggal</th>
                      <th className="px-3 py-3">Paket</th>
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
                        <td className="py-3 pr-4 text-[13px] text-[#475569]">
                          {new Date(s.started_at).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-[#0F172A]">
                            {s.session_name}
                          </div>
                          <div className="text-[12px] text-[#475569]">
                            {s.question_count} soal
                          </div>
                        </td>
                        <td className="tabular-nums px-3 py-3 font-medium text-[#0F172A]">
                          {s.status === "COMPLETED" ? s.score_twk : "—"}
                        </td>
                        <td className="tabular-nums px-3 py-3 font-medium text-[#0F172A]">
                          {s.status === "COMPLETED" ? s.score_tiu : "—"}
                        </td>
                        <td className="tabular-nums px-3 py-3 font-medium text-[#0F172A]">
                          {s.status === "COMPLETED" ? s.score_tkp : "—"}
                        </td>
                        <td className="tabular-nums px-3 py-3 font-bold text-[#0F172A]">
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
        </section>
      </main>
    </div>
  );
}
