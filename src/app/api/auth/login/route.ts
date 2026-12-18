import { NextResponse } from "next/server";
import { authenticateUser, setSessionCookie } from "@/lib/auth";
import type { UserRole } from "@/types/skd";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
      role?: UserRole;
    };

    const user = await authenticateUser({
      username: String(body.username ?? ""),
      password: String(body.password ?? ""),
      requiredRole: body.role === "admin" ? "admin" : undefined,
    });

    await setSessionCookie(user);
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Gagal masuk ke akun.",
      },
      { status: 401 }
    );
  }
}

