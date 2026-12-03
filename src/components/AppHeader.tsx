"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Database, PlayCircle } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Ringkasan" },
  { href: "/bank-soal", label: "Bank Soal" },
  { href: "/riwayat", label: "Riwayat" },
];

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="mx-auto flex min-h-[68px] max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-10">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[16px] font-bold tracking-tight text-[#0F172A]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#1E40AF] bg-[#EFF6FF] text-[13px] font-bold text-[#1E40AF]">
              SKD
            </span>
            <span>SKD Local Prep</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[44px] items-center rounded-[6px] px-3.5 text-[14px] font-semibold ${
                    active
                      ? "bg-[#EFF6FF] text-[#1E40AF]"
                      : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] px-2.5 py-1.5 text-[12px] font-semibold text-[#475569] sm:inline-flex">
            <Database className="h-3.5 w-3.5" />
            Supabase · PostgreSQL
          </span>
          <Link
            href="/scan"
            className="skd-btn-secondary !px-3 text-[13px]"
          >
            <Camera className="h-4 w-4" />
            <span className="hidden sm:inline">Scan Soal</span>
          </Link>
          <Link
            href="/tryout"
            className="skd-btn-primary !px-3.5 text-[13px]"
          >
            <PlayCircle className="h-4 w-4" />
            <span>Mulai Tryout</span>
          </Link>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Navigasi mobile"
        className="flex border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] flex-1 items-center justify-center border-b-2 text-[14px] font-semibold ${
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

