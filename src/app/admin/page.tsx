import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Camera, PlayCircle, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { StatProgressBar } from "@/components/StatProgressBar";
import { getCurrentUser } from "@/lib/auth";
import { getQuestionCategoryCounts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/login?role=admin&next=/admin");
  }

  let counts = {
    totalQuestions: 0,
    countsByCategory: { TWK: 0, TIU: 0, TKP: 0 },
  };
  let dbError: string | null = null;

  try {
    counts = await getQuestionCategoryCounts();
  } catch (err) {
    dbError =
      err instanceof Error ? err.message : "Gagal memuat ringkasan bank soal.";
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <AppHeader initialUser={user} />

      <main className="mx-auto max-w-[1360px] px-4 pb-10 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 pb-6 pt-8 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1E40AF]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Panel Admin
            </span>
            <h1 className="mt-2 text-[24px] font-bold leading-[32px] text-[#0F172A] lg:text-[32px] lg:leading-[40px]">
              Manajemen Soal SKD
            </h1>
            <p className="mt-1 text-[14px] leading-[20px] text-[#475569]">
              Pindai soal dari buku cetak menggunakan kamera/OCR atau kelola bank soal di Supabase.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/scan" className="skd-btn-primary">
              <Camera className="h-4 w-4" aria-hidden="true" />
              Scan Soal dari Buku
            </Link>
            <Link href="/tryout" className="skd-btn-secondary">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              Uji Coba Tryout
            </Link>
          </div>
        </div>

        {dbError && (
          <div
            role="alert"
            className="mb-6 rounded-[8px] border border-[#991B1B] bg-[#FEE2E2] p-4 text-[14px] text-[#991B1B]"
          >
            {dbError}
          </div>
        )}

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Soal TWK
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {counts.countsByCategory.TWK}
              </p>
              <p className="mt-1 text-[12px] text-[#475569]">
                Minimal 30 untuk 1 paket
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={counts.countsByCategory.TWK} target={30} />
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Soal TIU
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {counts.countsByCategory.TIU}
              </p>
              <p className="mt-1 text-[12px] text-[#475569]">
                Minimal 35 untuk 1 paket
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={counts.countsByCategory.TIU} target={35} />
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Soal TKP
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#0F172A]">
                {counts.countsByCategory.TKP}
              </p>
              <p className="mt-1 text-[12px] text-[#475569]">
                Minimal 45 untuk 1 paket
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={counts.countsByCategory.TKP} target={45} />
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-5">
            <div>
              <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#475569]">
                Total Bank Soal
              </p>
              <p className="tabular-nums mt-2 text-[32px] font-bold leading-[40px] text-[#1E40AF]">
                {counts.totalQuestions}
              </p>
              <p className="mt-1 text-[12px] text-[#475569]">
                Minimal 110 untuk Simulasi Penuh
              </p>
            </div>
            <div className="mt-3">
              <StatProgressBar current={counts.totalQuestions} target={110} />
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="skd-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <Camera className="h-5 w-5 text-[#1E40AF]" aria-hidden="true" />
                <h2 className="text-[20px] font-semibold text-[#0F172A]">
                  Scan Soal dari Buku
                </h2>
              </div>
              <p className="mt-2 text-[14px] leading-[22px] text-[#475569]">
                Foto soal dan pembahasan dari buku fisik menggunakan kamera HP
                atau laptop, potong gambar bila ada ilustrasi TIU, lalu ekstrak
                teks otomatis ke database.
              </p>
            </div>
            <div className="mt-5">
              <Link href="/scan" className="skd-btn-primary w-full sm:w-auto">
                <Camera className="h-4 w-4" aria-hidden="true" />
                Buka Pemindai Kamera
              </Link>
            </div>
          </div>

          <div className="skd-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <BookOpen
                  className="h-5 w-5 text-[#1E40AF]"
                  aria-hidden="true"
                />
                <h2 className="text-[20px] font-semibold text-[#0F172A]">
                  Kelola Bank Soal
                </h2>
              </div>
              <p className="mt-2 text-[14px] leading-[22px] text-[#475569]">
                Tambah soal manual, edit kunci atau link gambar Google Drive,
                hapus soal, serta ekspor atau impor paket soal dalam format JSON
                maupun CSV.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/bank-soal"
                className="skd-btn-secondary w-full sm:w-auto"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Buka Bank Soal
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
