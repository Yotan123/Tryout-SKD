import { CheckCircle2, Clock, HelpCircle, XCircle } from "lucide-react";
import type { QuestionCategory } from "@/types/skd";

export function CategoryBadge({ category }: { category: QuestionCategory }) {
  const labelMap: Record<QuestionCategory, string> = {
    TWK: "TWK · Wawasan Kebangsaan",
    TIU: "TIU · Intelegensia Umum",
    TKP: "TKP · Karakteristik Pribadi",
  };
  return (
    <span
      title={labelMap[category]}
      className="inline-flex items-center rounded-[6px] border border-[#CBD5E1] bg-[#F8F9FA] px-2.5 py-0.5 text-[12px] font-semibold text-[#0F172A]"
    >
      {category}
    </span>
  );
}

export function PassBadge({ passed }: { passed: boolean }) {
  if (passed) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#DCFCE7] px-2.5 py-1 text-[12px] font-semibold text-[#166534]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Lulus
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#FEE2E2] px-2.5 py-1 text-[12px] font-semibold text-[#991B1B]">
      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Tidak Lulus
    </span>
  );
}

export function InProgressBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#FEF3C7] px-2.5 py-1 text-[12px] font-semibold text-[#92400E]">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      Sedang Berjalan
    </span>
  );
}

export function AnswerStatusBadge({
  status,
}: {
  status: "CORRECT" | "WRONG" | "EMPTY" | "TKP";
  score?: number;
}) {
  if (status === "CORRECT") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#DCFCE7] px-2.5 py-1 text-[12px] font-semibold text-[#166534]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Benar (+5)
      </span>
    );
  }
  if (status === "WRONG") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#FEE2E2] px-2.5 py-1 text-[12px] font-semibold text-[#991B1B]">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Salah (0)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#F1F5F9] px-2.5 py-1 text-[12px] font-semibold text-[#475569]">
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Kosong (0)
    </span>
  );
}

