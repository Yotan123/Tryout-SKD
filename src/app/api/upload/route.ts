import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin, getSupabaseStorageBucket } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Berkas harus berupa gambar (JPG, PNG, atau WebP)." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 10 MB." },
        { status: 400 }
      );
    }

    const ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg";
    const filename = `skd-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

    const supabase = getSupabaseAdmin();
    const bucket = getSupabaseStorageBucket();
    const buffer = Buffer.from(await file.arrayBuffer());

    let { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filename, buffer, {
        contentType: file.type,
        upsert: false,
      });

    // Auto-create public bucket on first upload if missing
    if (uploadError && /bucket.*not found/i.test(uploadError.message)) {
      await supabase.storage.createBucket(bucket, { public: true });
      const retry = await supabase.storage
        .from(bucket)
        .upload(filename, buffer, {
          contentType: file.type,
          upsert: false,
        });
      uploadError = retry.error;
    }

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filename);

    return NextResponse.json({ path: urlData.publicUrl }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Gagal mengunggah gambar ke Supabase Storage: ${err.message}`
            : "Gagal mengunggah gambar.",
      },
      { status: 500 }
    );
  }
}
