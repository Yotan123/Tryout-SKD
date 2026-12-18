"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, ShieldCheck, User } from "lucide-react";
import type { AuthUser } from "@/types/skd";

interface AppHeaderProps {
  initialUser?: AuthUser | null;
}

export function AppHeader({ initialUser }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);

  useEffect(() => {
    if (initialUser !== undefined) {
      setUser(initialUser);
      return;
    }
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { user?: AuthUser | null }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [initialUser]);

  const isAdmin = user?.role === "admin";

  const navItems = isAdmin
    ? [
        { href: "/admin", label: "Panel Admin" },
        { href: "/bank-soal", label: "Bank Soal" },
        { href: "/dashboard", label: "Ringkasan" },
        { href: "/riwayat", label: "Riwayat" },
      ]
    : [
        { href: "/dashboard", label: "Ringkasan" },
        { href: "/riwayat", label: "Riwayat" },
      ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <header className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-stretch justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex items-stretch gap-6 lg:gap-8">
          <Link
            href={isAdmin ? "/admin" : "/dashboard"}
            className="flex items-center gap-2.5 text-[16px] font-bold leading-[24px] tracking-tight text-[#0F172A]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#1E40AF] bg-[#EFF6FF] text-[12px] font-bold text-[#1E40AF]">
              SKD
            </span>
            <span>SKD Local Prep</span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-stretch gap-1 md:flex"
          >
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center border-b-2 px-3 text-[14px] font-semibold leading-[20px] ${
                    active
                      ? "border-[#1E40AF] text-[#1E40AF]"
                      : "border-transparent text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="skd-status-pill hidden sm:inline-flex">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#166534]"
              aria-hidden="true"
            />
            Supabase Aktif
          </span>

          {user && (
            <span className="hidden items-center gap-1.5 text-[12px] font-semibold text-[#475569] lg:inline-flex">
              {isAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5 text-[#1E40AF]" />
              ) : (
                <User className="h-3.5 w-3.5 text-[#475569]" />
              )}
              {user.full_name}
            </span>
          )}

          <span
            className="hidden h-5 w-px bg-[#E2E8F0] sm:inline-block"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Keluar dari akun"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[6px] border border-[#64748B] bg-[#FFFFFF] px-3.5 text-[13px] font-semibold text-[#0F172A] hover:bg-[#F1F5F9] sm:min-h-[36px]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Navigasi mobile"
        className="flex border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 md:hidden"
      >
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] flex-1 items-center justify-center border-b-2 text-[13px] font-semibold ${
                active
                  ? "border-[#1E40AF] text-[#1E40AF]"
                  : "border-transparent text-[#475569]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
