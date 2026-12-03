import type { OptionKey, Question, QuestionCategory, TkpScores } from "@/types/skd";

export const PASSING_GRADES: Record<QuestionCategory, number> = {
  TWK: 65,
  TIU: 80,
  TKP: 166,
};

export const FULL_SKD_COUNTS: Record<QuestionCategory, number> = {
  TWK: 30,
  TIU: 35,
  TKP: 45,
};

export const FULL_SKD_DURATION_SECONDS = 100 * 60; // 100 menit

export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

export function formatDurationHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

export function calculateQuestionScore(
  question: Pick<Question, "category" | "correct_answer" | "tkp_scores">,
  userAnswer: OptionKey | null
): number {
  if (!userAnswer) return 0;
  if (question.category === "TKP") {
    if (!question.tkp_scores) return 0;
    const val = Number(question.tkp_scores[userAnswer] ?? 0);
    return Number.isFinite(val) ? val : 0;
  }
  return question.correct_answer === userAnswer ? 5 : 0;
}

export function evaluatePassStatus(params: {
  mode: "FULL_SKD" | "CUSTOM";
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  twkCount: number;
  tiuCount: number;
  tkpCount: number;
}): {
  passedTwk: boolean;
  passedTiu: boolean;
  passedTkp: boolean;
  isPassed: boolean;
  thresholds: { TWK: number; TIU: number; TKP: number };
} {
  // For standard BKN Full SKD (or full subtest counts), compare directly against official passing grades:
  // TWK >= 65 (30 soal), TIU >= 80 (35 soal), TKP >= 166 (45 soal).
  // For custom/smaller practice sets, scale proportionally to the number of questions included in the session.
  const twkThreshold =
    params.twkCount === 0
      ? 0
      : params.mode === "FULL_SKD" && params.twkCount >= 30
        ? PASSING_GRADES.TWK
        : Math.ceil((PASSING_GRADES.TWK / 150) * (params.twkCount * 5));

  const tiuThreshold =
    params.tiuCount === 0
      ? 0
      : params.mode === "FULL_SKD" && params.tiuCount >= 35
        ? PASSING_GRADES.TIU
        : Math.ceil((PASSING_GRADES.TIU / 175) * (params.tiuCount * 5));

  const tkpThreshold =
    params.tkpCount === 0
      ? 0
      : params.mode === "FULL_SKD" && params.tkpCount >= 45
        ? PASSING_GRADES.TKP
        : Math.ceil((PASSING_GRADES.TKP / 225) * (params.tkpCount * 5));

  const passedTwk = params.twkCount === 0 || params.scoreTwk >= twkThreshold;
  const passedTiu = params.tiuCount === 0 || params.scoreTiu >= tiuThreshold;
  const passedTkp = params.tkpCount === 0 || params.scoreTkp >= tkpThreshold;

  return {
    passedTwk,
    passedTiu,
    passedTkp,
    isPassed: passedTwk && passedTiu && passedTkp,
    thresholds: {
      TWK: twkThreshold,
      TIU: tiuThreshold,
      TKP: tkpThreshold,
    },
  };
}

export interface ParsedOcrResult {
  category?: QuestionCategory;
  sub_topic?: string;
  question_text?: string;
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  option_e?: string;
  correct_answer?: OptionKey;
  tkp_scores?: Partial<TkpScores>;
  explanation_text?: string;
}

/**
 * Parses raw Indonesian SKD OCR text from a printed book into structured fields.
 * Handles common patterns like:
 * - Soal nomor prefix ("1.", "12.", "Soal No. 5")
 * - Options "A.", "A)", "(A)" through "E."
 * - Kunci Jawaban ("Jawaban: B", "Kunci: C", "Kunci Jawaban : A")
 * - TKP scores ("A=5, B=3, C=4, D=2, E=1" or "A:5 B:4 ...")
 * - Pembahasan section ("Pembahasan:", "Penjelasan:")
 */
export function parseOcrBookText(
  rawText: string,
  targetSection: "BOTH" | "QUESTION" | "EXPLANATION" = "BOTH"
): ParsedOcrResult {
  const cleaned = rawText
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!cleaned) return {};

  const result: ParsedOcrResult = {};

  // Detect category hints
  if (/\b(TWK|Wawasan Kebangsaan|Pancasila|UUD\s*1945|Bela Negara|Bhinneka)\b/i.test(cleaned)) {
    result.category = "TWK";
  } else if (/\b(TIU|Intelegensia|Silogisme|Deret|Aritmatika|Analogi|Figural)\b/i.test(cleaned)) {
    result.category = "TIU";
  } else if (/\b(TKP|Karakteristik Pribadi|Pelayanan Publik|Jejaring Kerja|Anti Radikalisme)\b/i.test(cleaned)) {
    result.category = "TKP";
  }

  // Extract Kunci / Jawaban
  const keyMatch = cleaned.match(
    /(?:Kunci(?:\s*Jawaban)?|Jawaban(?:\s*Benar)?)\s*[:=\-]?\s*\(?([A-E])\)?\b/i
  );
  if (keyMatch) {
    result.correct_answer = keyMatch[1].toUpperCase() as OptionKey;
  }

  // Extract TKP scores like "A:5, B:4, C:3, D:2, E:1" or "A = 5"
  const tkpMatches = [...cleaned.matchAll(/\b([A-E])\s*[:=]\s*([1-5])\b/gi)];
  if (tkpMatches.length >= 3) {
    const scores: Partial<TkpScores> = {};
    for (const m of tkpMatches) {
      scores[m[1].toUpperCase() as OptionKey] = Number(m[2]);
    }
    result.tkp_scores = scores;
    if (!result.category) {
      result.category = "TKP";
    }
  }

  // Extract Pembahasan section if present
  const explSplit = cleaned.split(/(?:^|\n)\s*(?:Pembahasan|Penjelasan|Penyelesaian)\s*[:\-]?\s*/i);
  let questionPart = cleaned;
  if (explSplit.length > 1) {
    questionPart = explSplit[0].trim();
    result.explanation_text = explSplit.slice(1).join("\n").trim();
  } else if (targetSection === "EXPLANATION") {
    result.explanation_text = cleaned;
    return result;
  }

  if (targetSection === "EXPLANATION") {
    if (!result.explanation_text) {
      result.explanation_text = cleaned;
    }
    return result;
  }

  // Strip kunci line from questionPart if it appears before options or at bottom
  questionPart = questionPart
    .replace(/(?:^|\n)\s*(?:Kunci(?:\s*Jawaban)?|Jawaban(?:\s*Benar)?)\s*[:=\-]?.*$/gim, "")
    .trim();

  // Extract options A. through E.
  const optionRegex = /(?:^|\n)\s*\(?([A-E])[\.\)\]]\s+([\s\S]*?)(?=(?:\n\s*\(?[A-E][\.\)\]]\s+)|$)/g;
  const matches = [...questionPart.matchAll(optionRegex)];

  if (matches.length >= 2) {
    const firstMatchIdx = matches[0].index ?? 0;
    const rawStem = questionPart.slice(0, firstMatchIdx).trim();
    result.question_text = rawStem.replace(/^(?:Soal\s*(?:No\.?)?\s*)?\d+[\.\)]\s*/i, "").trim();

    for (const match of matches) {
      const letter = match[1].toUpperCase() as OptionKey;
      const body = match[2].replace(/\s*\n\s*/g, " ").trim();
      if (letter === "A") result.option_a = body;
      if (letter === "B") result.option_b = body;
      if (letter === "C") result.option_c = body;
      if (letter === "D") result.option_d = body;
      if (letter === "E") result.option_e = body;
    }
  } else {
    result.question_text = questionPart
      .replace(/^(?:Soal\s*(?:No\.?)?\s*)?\d+[\.\)]\s*/i, "")
      .trim();
  }

  return result;
}

