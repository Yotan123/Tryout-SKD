"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ExternalLink } from "lucide-react";
import { extractGoogleDriveFileId, resolveImageUrl } from "@/lib/skd-utils";

interface QuestionImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

export function QuestionImage({
  src,
  alt,
  className = "max-h-64 rounded-[6px] border border-[#E2E8F0] object-contain",
}: QuestionImageProps) {
  const resolvedSrc = resolveImageUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc) return null;

  const isGoogleDrive = Boolean(src && extractGoogleDriveFileId(src));

  if (failed) {
    return (
      <div className="rounded-[6px] border border-[#92400E] bg-[#FEF3C7] p-3 text-[12px] text-[#92400E]">
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">
              {isGoogleDrive
                ? "Gambar Google Drive tidak dapat dimuat."
                : "Gambar tidak dapat dimuat."}
            </p>
            {isGoogleDrive && (
              <p>
                Pastikan izin file di Google Drive disetel ke{" "}
                <strong>Anyone with the link (Siapa saja yang memiliki link)</strong>{" "}
                sebagai Viewer.
              </p>
            )}
            {src && (
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#1E40AF] hover:underline"
              >
                Buka tautan gambar asli
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

