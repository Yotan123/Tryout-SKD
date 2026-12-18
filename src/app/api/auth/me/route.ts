import { NextResponse } from "next/server";
import { getCurrentUser, hasAnyAdminAccount } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [user, hasAdmin] = await Promise.all([
      getCurrentUser(),
      hasAnyAdminAccount().catch(() => true),
    ]);
    return NextResponse.json({ user, hasAdmin });
  } catch (err) {
    return NextResponse.json(
      {
        user: null,
        hasAdmin: true,
        error: err instanceof Error ? err.message : "Gagal memeriksa sesi.",
      },
      { status: 500 }
    );
  }
}

