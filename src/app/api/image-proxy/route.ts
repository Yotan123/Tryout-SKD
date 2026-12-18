import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { extractGoogleDriveFileId } from "@/lib/skd-utils";

const GDRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,120}$/;

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
  Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
};

async function tryFetchImage(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, {
      headers: FETCH_HEADERS,
      redirect: "follow",
    });
    if (!res.ok) return null;

    const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
    if (!contentType.startsWith("image/")) {
      return null;
    }

    return res;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const idParam = searchParams.get("id")?.trim() ?? "";
  const urlParam = searchParams.get("url")?.trim() ?? "";

  const fileId = GDRIVE_ID_RE.test(idParam)
    ? idParam
    : extractGoogleDriveFileId(urlParam);

  if (!fileId) {
    return NextResponse.json(
      { error: "ID file Google Drive tidak valid." },
      { status: 400 }
    );
  }

  // Try thumbnail endpoint first (fast & bypasses Drive virus-scan HTML gate),
  // then direct uc download/view and googleusercontent CDN.
  const candidates = [
    `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`,
    `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1600`,
    `https://drive.google.com/uc?export=view&id=${encodeURIComponent(fileId)}`,
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
  ];

  for (const candidate of candidates) {
    const upstream = await tryFetchImage(candidate);
    if (upstream) {
      const contentType = upstream.headers.get("content-type") || "image/jpeg";
      const arrayBuffer = await upstream.arrayBuffer();
      return new NextResponse(arrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
      });
    }
  }

  return NextResponse.json(
    {
      error:
        "Gambar Google Drive gagal dimuat. Pastikan akses link Google Drive sudah disetel ke 'Anyone with the link / Siapa saja yang memiliki link'.",
    },
    { status: 404 }
  );
}

