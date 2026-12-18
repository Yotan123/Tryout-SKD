"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Crop,
  ImagePlus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { QuestionImage } from "@/components/QuestionImage";
import { OPTION_KEYS, parseOcrBookText } from "@/lib/skd-utils";
import type { OptionKey, QuestionCategory, TkpScores } from "@/types/skd";

type ScanMode = "ONE_PAGE" | "TWO_STEP";
type ScanStep = "QUESTION" | "EXPLANATION";
type CameraState = "IDLE" | "STREAMING" | "PREVIEW" | "DENIED";

interface DraftState {
  category: QuestionCategory;
  sub_topic: string;
  question_text: string;
  question_image_path: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: OptionKey;
  tkp_scores: TkpScores;
  explanation_text: string;
  explanation_image_path: string;
}

const INITIAL_DRAFT: DraftState = {
  category: "TWK",
  sub_topic: "",
  question_text: "",
  question_image_path: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  option_e: "",
  correct_answer: "A",
  tkp_scores: { A: 5, B: 4, C: 3, D: 2, E: 1 },
  explanation_text: "",
  explanation_image_path: "",
};

const DRAFT_STORAGE_KEY = "skd_scanner_draft_v1";
const GEMINI_KEY_STORAGE = "skd_gemini_api_key";

export default function ScanPage() {
  const [scanMode, setScanMode] = useState<ScanMode>("TWO_STEP");
  const [scanStep, setScanStep] = useState<ScanStep>("QUESTION");
  const [cameraState, setCameraState] = useState<CameraState>("IDLE");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropBox, setCropBox] = useState({
    top: 4,
    bottom: 96,
    left: 4,
    right: 96,
  });

  const [ocrEngine, setOcrEngine] = useState<"TESSERACT" | "GEMINI">("TESSERACT");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrStatusText, setOcrStatusText] = useState("");
  const [rawOcrOutput, setRawOcrOutput] = useState("");

  const [draft, setDraft] = useState<DraftState>(INITIAL_DRAFT);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Restore saved draft and optional Gemini API key
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DraftState>;
        setDraft((prev) => ({ ...prev, ...parsed }));
      }
      const savedKey = localStorage.getItem(GEMINI_KEY_STORAGE);
      if (savedKey) setGeminiApiKey(savedKey);
    } catch {
      // ignore localStorage read errors
    }
  }, []);

  // Persist draft automatically so corrections are never lost
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore quota errors
    }
  }, [draft]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  const startCamera = async () => {
    setCameraError(null);
    setFeedback(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraState("DENIED");
      setCameraError(
        "Browser tidak mengizinkan kamera langsung pada origin HTTP non-localhost. Gunakan tombol 'Kamera HP / Galeri' di bawah untuk memfoto langsung."
      );
      return;
    }

    try {
      stopCameraStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraState("STREAMING");
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 40);
    } catch {
      setCameraState("DENIED");
      setCameraError(
        "Izin kamera ditolak atau tidak tersedia. Gunakan tombol 'Kamera HP / Galeri' atau isi formulir di bawah secara manual."
      );
    }
  };

  const captureFromVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    stopCameraStream();
    setPreviewUrl(dataUrl);
    setCropBox({ top: 4, bottom: 96, left: 4, right: 96 });
    setCameraState("PREVIEW");
  };

  const handleFileSelected = (file: File) => {
    setCameraError(null);
    setFeedback(null);
    stopCameraStream();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
        setCropBox({ top: 4, bottom: 96, left: 4, right: 96 });
        setCameraState("PREVIEW");
      }
    };
    reader.readAsDataURL(file);
  };

  const getCroppedBlobAndDataUrl = async (): Promise<{
    blob: Blob;
    dataUrl: string;
  }> => {
    if (!previewUrl) throw new Error("Tidak ada foto pratinjau.");

    const img = new Image();
    img.src = previewUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Gagal memuat gambar."));
    });

    const sx = Math.floor((cropBox.left / 100) * img.naturalWidth);
    const sy = Math.floor((cropBox.top / 100) * img.naturalHeight);
    const sw = Math.max(
      20,
      Math.floor(((cropBox.right - cropBox.left) / 100) * img.naturalWidth)
    );
    const sh = Math.max(
      20,
      Math.floor(((cropBox.bottom - cropBox.top) / 100) * img.naturalHeight)
    );

    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak didukung.");

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Gagal membuat berkas gambar."))),
        "image/jpeg",
        0.92
      );
    });

    return { blob, dataUrl };
  };

  const applyParsedToDraft = (
    parsed: ReturnType<typeof parseOcrBookText>,
    target: "BOTH" | "QUESTION" | "EXPLANATION"
  ) => {
    setDraft((prev) => ({
      ...prev,
      category: parsed.category ?? prev.category,
      sub_topic: parsed.sub_topic ?? prev.sub_topic,
      question_text:
        target !== "EXPLANATION" && parsed.question_text
          ? parsed.question_text
          : prev.question_text,
      option_a:
        target !== "EXPLANATION" && parsed.option_a
          ? parsed.option_a
          : prev.option_a,
      option_b:
        target !== "EXPLANATION" && parsed.option_b
          ? parsed.option_b
          : prev.option_b,
      option_c:
        target !== "EXPLANATION" && parsed.option_c
          ? parsed.option_c
          : prev.option_c,
      option_d:
        target !== "EXPLANATION" && parsed.option_d
          ? parsed.option_d
          : prev.option_d,
      option_e:
        target !== "EXPLANATION" && parsed.option_e
          ? parsed.option_e
          : prev.option_e,
      correct_answer: parsed.correct_answer ?? prev.correct_answer,
      tkp_scores: parsed.tkp_scores
        ? { ...prev.tkp_scores, ...parsed.tkp_scores }
        : prev.tkp_scores,
      explanation_text:
        target !== "QUESTION" && parsed.explanation_text
          ? parsed.explanation_text
          : parsed.explanation_text ?? prev.explanation_text,
    }));
  };

  const runOcr = async () => {
    if (!previewUrl) return;
    setOcrRunning(true);
    setFeedback(null);
    const targetMode =
      scanMode === "ONE_PAGE"
        ? "BOTH"
        : scanStep === "QUESTION"
          ? "QUESTION"
          : "EXPLANATION";

    try {
      const { dataUrl } = await getCroppedBlobAndDataUrl();

      if (ocrEngine === "GEMINI") {
        setOcrStatusText("Mengirim gambar ke Gemini Vision...");
        const res = await fetch("/api/ocr/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: "image/jpeg",
            apiKey: geminiApiKey,
            mode: targetMode,
          }),
        });
        const payload = (await res.json()) as {
          parsed?: Record<string, unknown>;
          error?: string;
        };
        if (!res.ok || !payload.parsed) {
          throw new Error(payload.error || "Gagal membaca dengan Gemini.");
        }
        const p = payload.parsed;
        applyParsedToDraft(
          {
            category: p.category as QuestionCategory | undefined,
            sub_topic: p.sub_topic ? String(p.sub_topic) : undefined,
            question_text: p.question_text ? String(p.question_text) : undefined,
            option_a: p.option_a ? String(p.option_a) : undefined,
            option_b: p.option_b ? String(p.option_b) : undefined,
            option_c: p.option_c ? String(p.option_c) : undefined,
            option_d: p.option_d ? String(p.option_d) : undefined,
            option_e: p.option_e ? String(p.option_e) : undefined,
            correct_answer: p.correct_answer as OptionKey | undefined,
            tkp_scores: p.tkp_scores as Partial<TkpScores> | undefined,
            explanation_text: p.explanation_text
              ? String(p.explanation_text)
              : undefined,
          },
          targetMode
        );
        setRawOcrOutput(JSON.stringify(p, null, 2));
        setFeedback({
          type: "success",
          text: "Teks berhasil diekstrak dengan Gemini Vision. Silakan periksa sebelum menyimpan.",
        });
      } else {
        setOcrStatusText("Memuat mesin OCR offline (Tesseract)...");
        const Tesseract = await import("tesseract.js");
        const result = await Tesseract.recognize(dataUrl, "ind+eng", {
          logger: (m) => {
            if (m.status === "recognizing text") {
              setOcrStatusText(
                `Membaca teks... ${Math.round((m.progress ?? 0) * 100)}%`
              );
            } else if (m.status) {
              setOcrStatusText(`OCR: ${m.status}`);
            }
          },
        });
        const text = result.data.text || "";
        setRawOcrOutput(text);
        const parsed = parseOcrBookText(text, targetMode);
        applyParsedToDraft(parsed, targetMode);
        setFeedback({
          type: "success",
          text: "OCR selesai dan formulir diperbarui. Periksa salah ketik sebelum menyimpan.",
        });
      }

      if (scanMode === "TWO_STEP" && scanStep === "QUESTION") {
        setScanStep("EXPLANATION");
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? `${err.message} Draf Anda tetap aman dan bisa dikoreksi manual.`
            : "OCR gagal. Draf Anda tetap tersimpan.",
      });
    } finally {
      setOcrRunning(false);
      setOcrStatusText("");
    }
  };

  const attachCroppedImage = async (target: "question" | "explanation") => {
    if (!previewUrl) return;
    setUploadingImage(true);
    setFeedback(null);
    try {
      const { blob } = await getCroppedBlobAndDataUrl();
      const fd = new FormData();
      fd.append("file", blob, "crop.jpg");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { path?: string; error?: string };
      if (!res.ok || !data.path) {
        throw new Error(data.error || "Gagal mengunggah potongan gambar.");
      }
      setDraft((prev) =>
        target === "question"
          ? { ...prev, question_image_path: data.path! }
          : { ...prev, explanation_image_path: data.path! }
      );
      setFeedback({
        type: "success",
        text:
          target === "question"
            ? "Potongan gambar dilampirkan ke Gambar Soal."
            : "Potongan gambar dilampirkan ke Gambar Pembahasan.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal melampirkan gambar.",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveToDatabase = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: draft.category,
          sub_topic: draft.sub_topic || null,
          question_text: draft.question_text,
          question_image_path: draft.question_image_path || null,
          option_a: draft.option_a,
          option_b: draft.option_b,
          option_c: draft.option_c,
          option_d: draft.option_d,
          option_e: draft.option_e,
          correct_answer: draft.category === "TKP" ? null : draft.correct_answer,
          tkp_scores: draft.category === "TKP" ? draft.tkp_scores : null,
          explanation_text: draft.explanation_text || null,
          explanation_image_path: draft.explanation_image_path || null,
        }),
      });
      const data = (await res.json()) as { error?: string; question?: { id: number } };
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan ke database.");
      }

      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setDraft(INITIAL_DRAFT);
      setPreviewUrl(null);
      setCameraState("IDLE");
      setScanStep("QUESTION");
      setRawOcrOutput("");
      setFeedback({
        type: "success",
        text: `Soal #${data.question?.id ?? ""} tersimpan ke Bank Soal! Siap memindai soal berikutnya.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? `${err.message} Draf Anda tidak dihapus.`
            : "Gagal menyimpan. Draf Anda tetap tersimpan.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Mobile-first 56px header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex h-[56px] max-w-[520px] items-center justify-between px-4">
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-[#0F172A] hover:text-[#1E40AF]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Admin
          </Link>
          <h1 className="text-[16px] font-semibold text-[#0F172A]">
            Pemindai Soal Buku
          </h1>
          <Link
            href="/bank-soal"
            className="inline-flex min-h-[44px] items-center text-[13px] font-semibold text-[#1E40AF]"
          >
            Bank Soal
          </Link>
        </div>
      </header>

      {/* Single centered column (390-520px) */}
      <main className="mx-auto max-w-[520px] space-y-4 px-4 py-5">
        {/* Scan mode selector */}
        <section className="skd-card p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#0F172A]">
              Mode Pemindaian
            </span>
            <div className="inline-flex rounded-[6px] border border-[#CBD5E1] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setScanMode("TWO_STEP");
                  setScanStep("QUESTION");
                }}
                className={`rounded-[4px] px-2.5 py-1.5 text-[12px] font-semibold ${
                  scanMode === "TWO_STEP"
                    ? "bg-[#1E40AF] text-white"
                    : "text-[#475569]"
                }`}
              >
                2 Langkah
              </button>
              <button
                type="button"
                onClick={() => setScanMode("ONE_PAGE")}
                className={`rounded-[4px] px-2.5 py-1.5 text-[12px] font-semibold ${
                  scanMode === "ONE_PAGE"
                    ? "bg-[#1E40AF] text-white"
                    : "text-[#475569]"
                }`}
              >
                1 Halaman Utuh
              </button>
            </div>
          </div>

          {scanMode === "TWO_STEP" && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setScanStep("QUESTION")}
                className={`min-h-[44px] rounded-[6px] border px-3 text-[13px] font-semibold ${
                  scanStep === "QUESTION"
                    ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#475569]"
                }`}
              >
                1. Foto Soal & Opsi
              </button>
              <button
                type="button"
                onClick={() => setScanStep("EXPLANATION")}
                className={`min-h-[44px] rounded-[6px] border px-3 text-[13px] font-semibold ${
                  scanStep === "EXPLANATION"
                    ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#475569]"
                }`}
              >
                2. Foto Pembahasan
              </button>
            </div>
          )}
        </section>

        {/* Camera / Preview frame (358x224 ratio) */}
        <section className="skd-card p-4">
          <div className="relative aspect-[358/224] w-full overflow-hidden rounded-[6px] border border-[#64748B] bg-[#0F172A]">
            {cameraState === "STREAMING" && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                {/* High-contrast white crop guide */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-[4px] border-2 border-dashed border-white/90"
                />
              </>
            )}

            {cameraState === "PREVIEW" && previewUrl && (
              <div className="relative h-full w-full bg-[#0F172A]">
                <img
                  src={previewUrl}
                  alt="Pratinjau foto halaman buku"
                  className="h-full w-full object-contain"
                />
                {/* Crop guide overlay reflecting cropBox */}
                <div
                  aria-hidden="true"
                  style={{
                    top: `${cropBox.top}%`,
                    bottom: `${100 - cropBox.bottom}%`,
                    left: `${cropBox.left}%`,
                    right: `${100 - cropBox.right}%`,
                  }}
                  className="pointer-events-none absolute border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]"
                />
              </div>
            )}

            {(cameraState === "IDLE" || cameraState === "DENIED") && (
              <div className="flex h-full flex-col items-center justify-center p-4 text-center text-white">
                <Camera className="h-8 w-8 text-white/80" aria-hidden="true" />
                <p className="mt-2 text-[14px] font-semibold">
                  {scanMode === "ONE_PAGE"
                    ? "Siap Memfoto Halaman Soal"
                    : scanStep === "QUESTION"
                      ? "Langkah 1: Foto Soal & Pilihan A–E"
                      : "Langkah 2: Foto Kunci & Pembahasan"}
                </p>
                <p className="mt-1 text-[12px] text-white/75">
                  Posisikan buku di tempat terang agar hasil OCR akurat
                </p>
              </div>
            )}
          </div>

          {cameraError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-[6px] border border-[#92400E] bg-[#FEF3C7] p-3 text-[13px] text-[#92400E]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Action buttons OUTSIDE the image frame */}
          <div className="mt-3 flex flex-wrap gap-2">
            {cameraState === "STREAMING" ? (
              <>
                <button
                  type="button"
                  onClick={captureFromVideo}
                  className="skd-btn-primary flex-1"
                >
                  <Camera className="h-4 w-4" />
                  Ambil Foto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    setCameraState("IDLE");
                  }}
                  className="skd-btn-secondary"
                >
                  Tutup
                </button>
              </>
            ) : cameraState === "PREVIEW" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setCameraState("IDLE");
                  }}
                  className="skd-btn-secondary"
                >
                  <RotateCcw className="h-4 w-4" />
                  Foto Ulang
                </button>
                <button
                  type="button"
                  disabled={ocrRunning}
                  onClick={() => void runOcr()}
                  className="skd-btn-primary flex-1"
                >
                  <Sparkles className="h-4 w-4" />
                  {ocrRunning ? "Membaca OCR..." : "Proses OCR & Isi Form"}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="skd-btn-primary flex-1"
                >
                  <Camera className="h-4 w-4" />
                  Buka Kamera Live
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="skd-btn-secondary flex-1"
                >
                  <ImagePlus className="h-4 w-4" />
                  Kamera HP / Galeri
                </button>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
                e.currentTarget.value = "";
              }}
            />
          </div>

          {/* Crop adjustment & attach image controls when preview exists */}
          {cameraState === "PREVIEW" && previewUrl && (
            <div className="mt-4 space-y-3 rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F172A]">
                  <Crop className="h-3.5 w-3.5" />
                  Atur Area Potong (Crop)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCropBox({ top: 4, bottom: 96, left: 4, right: 96 })
                  }
                  className="text-[12px] font-semibold text-[#1E40AF] hover:underline"
                >
                  Reset Crop
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[12px] text-[#475569]">
                <label className="block">
                  Atas ({cropBox.top}%)
                  <input
                    type="range"
                    min={0}
                    max={Math.max(5, cropBox.bottom - 10)}
                    value={cropBox.top}
                    onChange={(e) =>
                      setCropBox((c) => ({ ...c, top: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
                <label className="block">
                  Bawah ({cropBox.bottom}%)
                  <input
                    type="range"
                    min={Math.min(95, cropBox.top + 10)}
                    max={100}
                    value={cropBox.bottom}
                    onChange={(e) =>
                      setCropBox((c) => ({ ...c, bottom: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
                <label className="block">
                  Kiri ({cropBox.left}%)
                  <input
                    type="range"
                    min={0}
                    max={Math.max(5, cropBox.right - 10)}
                    value={cropBox.left}
                    onChange={(e) =>
                      setCropBox((c) => ({ ...c, left: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
                <label className="block">
                  Kanan ({cropBox.right}%)
                  <input
                    type="range"
                    min={Math.min(95, cropBox.left + 10)}
                    max={100}
                    value={cropBox.right}
                    onChange={(e) =>
                      setCropBox((c) => ({ ...c, right: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => void attachCroppedImage("question")}
                  className="skd-btn-secondary flex-1 !min-h-[40px] text-[12px]"
                >
                  Simpan Potongan sbg Gambar Soal
                </button>
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => void attachCroppedImage("explanation")}
                  className="skd-btn-secondary flex-1 !min-h-[40px] text-[12px]"
                >
                  Simpan sbg Gambar Pembahasan
                </button>
              </div>
            </div>
          )}

          {/* OCR Engine Selector */}
          <div className="mt-3 border-t border-[#E2E8F0] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-semibold text-[#475569]">Mesin OCR:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOcrEngine("TESSERACT")}
                  className={`rounded-[4px] border px-2.5 py-1 font-semibold ${
                    ocrEngine === "TESSERACT"
                      ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
                      : "border-[#CBD5E1] text-[#475569]"
                  }`}
                >
                  Offline (Tesseract)
                </button>
                <button
                  type="button"
                  onClick={() => setOcrEngine("GEMINI")}
                  className={`rounded-[4px] border px-2.5 py-1 font-semibold ${
                    ocrEngine === "GEMINI"
                      ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]"
                      : "border-[#CBD5E1] text-[#475569]"
                  }`}
                >
                  Gemini Vision (Online)
                </button>
              </div>
            </div>

            {ocrEngine === "GEMINI" && (
              <div className="mt-2">
                <label htmlFor="gemini-key" className="skd-label !text-[12px]">
                  Gemini API Key (tersimpan hanya di browser lokal)
                </label>
                <input
                  id="gemini-key"
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => {
                    setGeminiApiKey(e.target.value);
                    try {
                      localStorage.setItem(GEMINI_KEY_STORAGE, e.target.value);
                    } catch {
                      // ignore
                    }
                  }}
                  placeholder="AIza... (opsional jika sudah set GEMINI_API_KEY)"
                  className="skd-input !min-h-[40px] !text-[13px]"
                />
              </div>
            )}

            {ocrRunning && ocrStatusText && (
              <p className="mt-2 text-[12px] font-medium text-[#1E40AF]">
                {ocrStatusText}
              </p>
            )}
          </div>
        </section>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-2 rounded-[8px] border p-3.5 text-[13px] font-medium ${
              feedback.type === "success"
                ? "border-[#166534] bg-[#DCFCE7] text-[#166534]"
                : "border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Review Before Save Form */}
        <form onSubmit={handleSaveToDatabase} className="skd-card space-y-3 p-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Koreksi & Simpan ke Database
            </h2>
            <button
              type="button"
              onClick={() => {
                setDraft(INITIAL_DRAFT);
                localStorage.removeItem(DRAFT_STORAGE_KEY);
                setRawOcrOutput("");
              }}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#991B1B] hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Bersihkan Draf
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="scan-cat" className="skd-label">
                Kategori
              </label>
              <select
                id="scan-cat"
                value={draft.category}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    category: e.target.value as QuestionCategory,
                  }))
                }
                className="skd-select"
              >
                <option value="TWK">TWK</option>
                <option value="TIU">TIU</option>
                <option value="TKP">TKP</option>
              </select>
            </div>
            <div>
              <label htmlFor="scan-subtopic" className="skd-label">
                Sub-topik (Opsional)
              </label>
              <input
                id="scan-subtopic"
                type="text"
                value={draft.sub_topic}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, sub_topic: e.target.value }))
                }
                placeholder="Misal: Deret, UUD 1945"
                className="skd-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="scan-question" className="skd-label">
              Teks Soal
            </label>
            <textarea
              id="scan-question"
              rows={4}
              required
              value={draft.question_text}
              onChange={(e) =>
                setDraft((d) => ({ ...d, question_text: e.target.value }))
              }
              placeholder="Hasil OCR teks soal akan muncul di sini..."
              className="skd-textarea"
            />
          </div>

          {draft.question_image_path && (
            <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-2.5">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#0F172A]">
                <span>Gambar Soal Terlampir</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, question_image_path: "" }))
                  }
                  className="text-[#991B1B] hover:underline"
                >
                  Hapus
                </button>
              </div>
              <QuestionImage
                src={draft.question_image_path}
                alt="Gambar soal terlampir"
                className="mt-2 max-h-36 rounded border border-[#E2E8F0] object-contain"
              />
            </div>
          )}

          {(
            [
              ["A", "option_a"],
              ["B", "option_b"],
              ["C", "option_c"],
              ["D", "option_d"],
              ["E", "option_e"],
            ] as const
          ).map(([letter, key]) => (
            <div key={letter}>
              <label htmlFor={`scan-opt-${letter}`} className="skd-label">
                Opsi {letter}
              </label>
              <input
                id={`scan-opt-${letter}`}
                type="text"
                required
                value={draft[key]}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [key]: e.target.value }))
                }
                placeholder={`Isi pilihan ${letter}`}
                className="skd-input"
              />
            </div>
          ))}

          {draft.category !== "TKP" ? (
            <div>
              <label htmlFor="scan-key" className="skd-label">
                Kunci Jawaban ({draft.category})
              </label>
              <select
                id="scan-key"
                value={draft.correct_answer}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    correct_answer: e.target.value as OptionKey,
                  }))
                }
                className="skd-select"
              >
                {OPTION_KEYS.map((k) => (
                  <option key={k} value={k}>
                    Opsi {k} (+5 poin)
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <span className="skd-label">Bobot Skor TKP (1–5)</span>
              <div className="grid grid-cols-5 gap-1.5">
                {OPTION_KEYS.map((k) => (
                  <div key={k}>
                    <label
                      htmlFor={`scan-tkp-${k}`}
                      className="mb-1 block text-center text-[12px] font-semibold text-[#475569]"
                    >
                      {k}
                    </label>
                    <select
                      id={`scan-tkp-${k}`}
                      value={draft.tkp_scores[k]}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          tkp_scores: {
                            ...d.tkp_scores,
                            [k]: Number(e.target.value),
                          },
                        }))
                      }
                      className="skd-select !px-2"
                    >
                      {[5, 4, 3, 2, 1].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="scan-expl" className="skd-label">
              Pembahasan dari Buku (Opsional)
            </label>
            <textarea
              id="scan-expl"
              rows={3}
              value={draft.explanation_text}
              onChange={(e) =>
                setDraft((d) => ({ ...d, explanation_text: e.target.value }))
              }
              placeholder="Hasil scan pembahasan atau ketik ringkasannya..."
              className="skd-textarea"
            />
          </div>

          {draft.explanation_image_path && (
            <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-2.5">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#0F172A]">
                <span>Gambar Pembahasan Terlampir</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, explanation_image_path: "" }))
                  }
                  className="text-[#991B1B] hover:underline"
                >
                  Hapus
                </button>
              </div>
              <QuestionImage
                src={draft.explanation_image_path}
                alt="Gambar pembahasan terlampir"
                className="mt-2 max-h-36 rounded border border-[#E2E8F0] object-contain"
              />
            </div>
          )}

          {rawOcrOutput && (
            <details className="rounded-[6px] border border-[#E2E8F0] bg-[#F8F9FA] p-2.5 text-[12px]">
              <summary className="cursor-pointer font-semibold text-[#475569]">
                Lihat Teks Mentah Hasil OCR
              </summary>
              <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[11px] text-[#0F172A]">
                {rawOcrOutput}
              </pre>
            </details>
          )}

          <button
            type="submit"
            disabled={saving}
            className="skd-btn-primary w-full"
          >
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan ke Database"}
          </button>
        </form>
      </main>
    </div>
  );
}

