import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AuthUser, UserRole } from "@/types/skd";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "./session-token";
import { getSupabaseAdmin } from "./supabase";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  try {
    const actual = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setSessionCookie(user: AuthUser): Promise<void> {
  const token = await signSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function hasAnyAdminAccount(): Promise<boolean> {
  if (process.env.ADMIN_PASSWORD?.trim()) {
    return true;
  }
  const supabase = getSupabaseAdmin();
  const { count, error } = await supabase
    .from("app_users")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  if (error) {
    throw new Error(
      `Gagal memeriksa akun admin di Supabase (pastikan supabase/schema.sql terbaru sudah dijalankan): ${error.message}`
    );
  }
  return (count ?? 0) > 0;
}

async function ensureEnvAdminInDb(username: string, password: string): Promise<AuthUser> {
  const supabase = getSupabaseAdmin();
  const normalized = normalizeUsername(username);
  const { data: existing } = await supabase
    .from("app_users")
    .select("id, username, full_name, role")
    .eq("username", normalized)
    .maybeSingle();

  if (existing) {
    if (existing.role !== "admin") {
      await supabase
        .from("app_users")
        .update({ role: "admin" })
        .eq("id", existing.id);
    }
    return {
      id: Number(existing.id),
      username: String(existing.username),
      full_name: String(existing.full_name),
      role: "admin",
    };
  }

  const { data: created, error } = await supabase
    .from("app_users")
    .insert({
      username: normalized,
      full_name: "Administrator",
      password_hash: hashPassword(password),
      role: "admin",
    })
    .select("id, username, full_name, role")
    .single();

  if (error || !created) {
    throw new Error(`Gagal menyiapkan akun admin: ${error?.message ?? "Unknown error"}`);
  }

  return {
    id: Number(created.id),
    username: String(created.username),
    full_name: String(created.full_name),
    role: "admin",
  };
}

export async function authenticateUser(params: {
  username: string;
  password: string;
  requiredRole?: UserRole;
}): Promise<AuthUser> {
  const username = normalizeUsername(params.username);
  const password = params.password;

  if (!username || !password) {
    throw new Error("Username dan kata sandi wajib diisi.");
  }

  // Support optional env-configured Admin credentials
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
  const envAdminUser = normalizeUsername(
    process.env.ADMIN_USERNAME?.trim() || "admin"
  );

  if (
    envAdminPass &&
    username === envAdminUser &&
    password === envAdminPass
  ) {
    return ensureEnvAdminInDb(envAdminUser, envAdminPass);
  }

  const supabase = getSupabaseAdmin();
  const { data: userRow, error } = await supabase
    .from("app_users")
    .select("id, username, full_name, password_hash, role")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    throw new Error(
      `Gagal membaca tabel app_users (pastikan supabase/schema.sql terbaru sudah dijalankan): ${error.message}`
    );
  }

  if (!userRow || !verifyPassword(password, String(userRow.password_hash))) {
    throw new Error("Username atau kata sandi salah.");
  }

  const role = userRow.role as UserRole;
  if (params.requiredRole === "admin" && role !== "admin") {
    throw new Error("Akun ini bukan akun Admin. Gunakan login Admin.");
  }

  return {
    id: Number(userRow.id),
    username: String(userRow.username),
    full_name: String(userRow.full_name),
    role,
  };
}

export async function registerUser(params: {
  username: string;
  fullName: string;
  password: string;
  role?: UserRole;
}): Promise<AuthUser> {
  const username = normalizeUsername(params.username);
  const fullName = params.fullName.trim();
  const password = params.password;
  const role: UserRole = params.role === "admin" ? "admin" : "user";

  if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
    throw new Error(
      "Username harus 3–32 karakter (huruf kecil, angka, titik, garis bawah, atau tanda hubung)."
    );
  }
  if (fullName.length < 2) {
    throw new Error("Nama lengkap minimal 2 karakter.");
  }
  if (password.length < 6) {
    throw new Error("Kata sandi minimal 6 karakter.");
  }

  if (role === "admin") {
    const adminExists = await hasAnyAdminAccount();
    if (adminExists) {
      throw new Error(
        "Akun admin sudah terdaftar. Silakan masuk melalui form Login Admin."
      );
    }
  }

  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase
    .from("app_users")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (existing) {
    throw new Error("Username sudah digunakan. Pilih username lain.");
  }

  const { data: created, error } = await supabase
    .from("app_users")
    .insert({
      username,
      full_name: fullName,
      password_hash: hashPassword(password),
      role,
    })
    .select("id, username, full_name, role")
    .single();

  if (error || !created) {
    throw new Error(
      `Gagal mendaftarkan akun: ${error?.message ?? "Unknown error"}`
    );
  }

  return {
    id: Number(created.id),
    username: String(created.username),
    full_name: String(created.full_name),
    role: created.role as UserRole,
  };
}

export async function requireApiUser(): Promise<
  { user: AuthUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireApiAdmin(): Promise<
  { user: AuthUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth;
  if (auth.user.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Akses ditolak. Fitur ini khusus Admin." },
        { status: 403 }
      ),
    };
  }
  return { user: auth.user };
}

