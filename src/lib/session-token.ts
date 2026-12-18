import type { AuthUser } from "@/types/skd";

export const SESSION_COOKIE_NAME = "skd_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  userId: number;
  username: string;
  fullName: string;
  role: "user" | "admin";
  exp: number;
}

function getSecretSource(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_URL?.trim() ||
    "skd-local-prep-default-secret"
  );
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const rawSecret = encoder.encode(`skd-session-v1:${getSecretSource()}`);
  const hashed = await crypto.subtle.digest("SHA-256", rawSecret);
  return crypto.subtle.importKey(
    "raw",
    hashed,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(user: AuthUser): Promise<string> {
  const payload: SessionPayload = {
    userId: user.id,
    username: user.username,
    fullName: user.full_name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };

  const encoder = new TextEncoder();
  const payloadEncoded = bytesToBase64Url(
    encoder.encode(JSON.stringify(payload))
  );
  const key = await getHmacKey();
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payloadEncoded)
  );
  const sigEncoded = bytesToBase64Url(new Uint8Array(signature));
  return `${payloadEncoded}.${sigEncoded}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<AuthUser | null> {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadEncoded, sigEncoded] = parts;
  if (!payloadEncoded || !sigEncoded) return null;

  try {
    const encoder = new TextEncoder();
    const key = await getHmacKey();
    const sigBytes = base64UrlToBytes(sigEncoded);
    const sigBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      encoder.encode(payloadEncoded)
    );
    if (!valid) return null;

    const payloadBytes = base64UrlToBytes(payloadEncoded);
    const decoded = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as Partial<SessionPayload>;

    if (
      !decoded.userId ||
      !decoded.username ||
      !decoded.fullName ||
      (decoded.role !== "user" && decoded.role !== "admin") ||
      !decoded.exp ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return {
      id: Number(decoded.userId),
      username: decoded.username,
      full_name: decoded.fullName,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

