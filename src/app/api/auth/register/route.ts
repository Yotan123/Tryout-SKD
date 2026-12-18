import { NextResponse } from "next/server";
import { registerUser, setSessionCookie } from "@/lib/auth";
import type { UserRole } from "@/types/skd";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      fullName?: string;
      password?: string;
      role?: UserRole;
    };

    const user = await registerUser({
      username: String(body.username ?? ""),
      fullName: String(body.fullName ?? ""),
      password: String(body.password ?? ""),
      role: body.role === "admin" ? "admin" : "user",
    });

    await setSessionCookie(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal mendaftarkan akun baru.",
      },
      { status: 400 }
    );
  }
}

