import os from "node:os";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function getLocalLanUrls(port = "3000"): string[] {
  const interfaces = os.networkInterfaces();
  const urls: string[] = [];
  for (const ifaceList of Object.values(interfaces)) {
    if (!ifaceList) continue;
    for (const info of ifaceList) {
      if (info.family === "IPv4" && !info.internal) {
        urls.push(`http://${info.address}:${port}/scan`);
      }
    }
  }
  return urls;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const port = url.port || "3000";
    const lanScanUrls = getLocalLanUrls(port);

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Konfigurasi Supabase belum diisi. Tambahkan SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local atau Vercel Environment Variables.",
          supabaseConfigured: false,
          lanScanUrls,
        },
        { status: 503 }
      );
    }

    const auth = await requireApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const stats = await getDashboardStats(auth.user.id);
    return NextResponse.json({
      ...stats,
      user: auth.user,
      supabaseConfigured: true,
      lanScanUrls,
    });
  } catch (err) {
    console.error("Dashboard GET error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memuat ringkasan dashboard.",
      },
      { status: 500 }
    );
  }
}
