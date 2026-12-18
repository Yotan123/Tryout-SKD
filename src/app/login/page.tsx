"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  AlertCircle,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import type { AuthUser, UserRole } from "@/types/skd";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialRole: UserRole =
    searchParams.get("role") === "admin" ? "admin" : "user";
  const nextParam = searchParams.get("next") || "";

  const [roleTab, setRoleTab] = useState<UserRole>(initialRole);
  const [userAction, setUserAction] = useState<"login" | "register">("login");

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [checkingSession, setCheckingSession] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRoleTab(searchParams.get("role") === "admin" ? "admin" : "user");
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { user?: AuthUser | null; hasAdmin?: boolean }) => {
        if (!active) return;
        setCurrentUser(data.user ?? null);
        setHasAdmin(data.hasAdmin ?? true);
        setCheckingSession(false);
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const getSafeRedirect = (targetRole: UserRole): string => {
    if (nextParam.startsWith("/") && !nextParam.startsWith("//")) {
      return nextParam;
    }
    return targetRole === "admin" ? "/admin" : "/dashboard";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const isRegisterUser = roleTab === "user" && userAction === "register";
      const isFirstAdminSetup = roleTab === "admin" && !hasAdmin;

      const endpoint =
        isRegisterUser || isFirstAdminSetup
          ? "/api/auth/register"
          : "/api/auth/login";

      const payload =
        isRegisterUser || isFirstAdminSetup
          ? { username, fullName, password, role: roleTab }
          : { username, password, role: roleTab };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || "Autentikasi gagal.");
      }

      router.push(getSafeRedirect(roleTab));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
    router.refresh();
  };

  const alreadySatisfiesTab =
    currentUser &&
    ((roleTab === "user" &&
      (currentUser.role === "user" || currentUser.role === "admin")) ||
      (roleTab === "admin" && currentUser.role === "admin"));

  return (
    <div className="skd-dot-bg flex min-h-screen items-center justify-center px-4 py-8">
      <main className="w-full max-w-[440px] overflow-hidden rounded-[8px] border border-[#E2E8F0] border-t-[3px] border-t-[#1E40AF] bg-[#FFFFFF]">
          {/* Header Kartu */}
          <div className="border-b border-[#E2E8F0] px-7 pb-5 pt-7">
            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-1 text-[11px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-[#1E40AF]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#1E40AF]"
                aria-hidden="true"
              />
              SKD LOCAL PREP
            </span>
            <h1 className="mt-3 text-[24px] font-bold leading-[32px] text-[#0F172A]">
              {roleTab === "admin"
                ? "Masuk Admin SKD Local Prep"
                : "Masuk ke SKD Local Prep"}
            </h1>
            <p className="mt-1.5 text-[14px] leading-[20px] text-[#475569]">
              {roleTab === "admin"
                ? "Akses panel admin untuk memindai soal buku dan mengelola bank soal."
                : "Akses tryout CAT SKD dan simpan riwayat skor khusus akun Anda."}
            </p>
          </div>

          {/* Body Kartu */}
          <div className="px-7 py-6">
            {/* Role switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-1">
              <button
                type="button"
                onClick={() => {
                  setRoleTab("user");
                  setError(null);
                }}
                className={`min-h-[40px] rounded-[4px] text-[13px] font-semibold ${
                  roleTab === "user"
                    ? "border border-[#CBD5E1] bg-[#FFFFFF] text-[#1E40AF]"
                    : "border border-transparent text-[#475569]"
                }`}
              >
                Peserta Tryout
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoleTab("admin");
                  setError(null);
                }}
                className={`min-h-[40px] rounded-[4px] text-[13px] font-semibold ${
                  roleTab === "admin"
                    ? "border border-[#CBD5E1] bg-[#FFFFFF] text-[#1E40AF]"
                    : "border border-transparent text-[#475569]"
                }`}
              >
                Admin
              </button>
            </div>

            {!checkingSession && currentUser && (
              <div className="mt-4 rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 text-[13px]">
                <p className="font-semibold text-[#0F172A]">
                  Aktif sebagai {currentUser.full_name} (@{currentUser.username}) ·{" "}
                  <span className="uppercase">{currentUser.role}</span>
                </p>
                {roleTab === "admin" && currentUser.role !== "admin" ? (
                  <p className="mt-1 text-[#92400E]">
                    Akun Anda saat ini adalah peserta. Silakan masuk dengan akun Admin di bawah untuk mengakses halaman Admin.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {alreadySatisfiesTab && (
                      <Link
                        href={getSafeRedirect(roleTab)}
                        className="skd-btn-primary !min-h-[40px] text-[13px]"
                      >
                        Lanjutkan ke{" "}
                        {roleTab === "admin" ? "Panel Admin" : "Dashboard"}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="skd-btn-secondary !min-h-[40px] text-[13px]"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            )}

            {roleTab === "user" && (
              <div className="mt-4 flex gap-4 border-b border-[#E2E8F0] text-[14px] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setUserAction("login");
                    setError(null);
                  }}
                  className={`border-b-2 pb-2.5 ${
                    userAction === "login"
                      ? "border-[#1E40AF] text-[#1E40AF]"
                      : "border-transparent text-[#475569]"
                  }`}
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserAction("register");
                    setError(null);
                  }}
                  className={`border-b-2 pb-2.5 ${
                    userAction === "register"
                      ? "border-[#1E40AF] text-[#1E40AF]"
                      : "border-transparent text-[#475569]"
                  }`}
                >
                  Daftar Baru
                </button>
              </div>
            )}

            {roleTab === "admin" && !hasAdmin && !checkingSession && (
              <div className="mt-4 rounded-[6px] border border-[#166534] bg-[#DCFCE7] p-3 text-[13px] text-[#166534]">
                <p className="font-semibold">Pengaturan Admin Pertama Kali</p>
                <p className="mt-0.5">
                  Belum ada akun admin terdaftar. Buat akun admin pertama Anda di bawah ini.
                </p>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-[6px] border border-[#991B1B] bg-[#FEE2E2] p-3 text-[13px] font-medium text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {((roleTab === "user" && userAction === "register") ||
                (roleTab === "admin" && !hasAdmin)) && (
                <div>
                  <label htmlFor="auth-fullname" className="skd-label">
                    Nama Lengkap
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="skd-input skd-input-auth"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-username" className="skd-label">
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    roleTab === "admin" ? "Masukkan username admin" : "Masukkan username"
                  }
                  className="skd-input skd-input-auth"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="skd-label">
                  Kata Sandi
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete={
                    roleTab === "user" && userAction === "register"
                      ? "new-password"
                      : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="skd-input skd-input-auth"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="skd-btn-primary !min-h-[48px] w-full"
              >
                {roleTab === "admin" ? (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                ) : userAction === "register" ? (
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                )}
                {submitting
                  ? "Memproses..."
                  : roleTab === "admin"
                    ? hasAdmin
                      ? "Masuk"
                      : "Buat Akun Admin"
                    : userAction === "register"
                      ? "Daftar & Masuk"
                      : "Masuk"}
              </button>
            </form>
          </div>

          {/* Footer Kartu */}
          <div className="rounded-b-[8px] border-t border-[#E2E8F0] bg-[#F8F9FA] px-7 py-4">
            <p className="text-[12px] leading-[16px] text-[#475569]">
              Untuk pemindaian kamera dari ponsel, gunakan origin aman atau HTTPS lokal.
            </p>
          </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="skd-dot-bg flex min-h-screen items-center justify-center text-[14px] text-[#475569]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
