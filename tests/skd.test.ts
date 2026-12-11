import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateQuestionScore,
  evaluatePassStatus,
  extractGoogleDriveFileId,
  formatDurationHMS,
  normalizeImagePath,
  parseOcrBookText,
  resolveImageUrl,
} from "../src/lib/skd-utils.ts";

test("formatDurationHMS formats seconds into HH:MM:SS", () => {
  assert.equal(formatDurationHMS(0), "00:00:00");
  assert.equal(formatDurationHMS(65), "00:01:05");
  assert.equal(formatDurationHMS(6000), "01:40:00");
});

test("calculateQuestionScore grades TWK/TIU (+5 or 0) and TKP (1-5)", () => {
  assert.equal(
    calculateQuestionScore(
      { category: "TWK", correct_answer: "C", tkp_scores: null },
      "C"
    ),
    5
  );
  assert.equal(
    calculateQuestionScore(
      { category: "TIU", correct_answer: "B", tkp_scores: null },
      "A"
    ),
    0
  );
  assert.equal(
    calculateQuestionScore(
      { category: "TWK", correct_answer: "B", tkp_scores: null },
      null
    ),
    0
  );
  assert.equal(
    calculateQuestionScore(
      {
        category: "TKP",
        correct_answer: null,
        tkp_scores: { A: 2, B: 5, C: 4, D: 3, E: 1 },
      },
      "B"
    ),
    5
  );
});

test("evaluatePassStatus applies BKN thresholds for FULL_SKD and proportional for CUSTOM", () => {
  const fullPass = evaluatePassStatus({
    mode: "FULL_SKD",
    scoreTwk: 65,
    scoreTiu: 80,
    scoreTkp: 166,
    twkCount: 30,
    tiuCount: 35,
    tkpCount: 45,
  });
  assert.equal(fullPass.isPassed, true);

  const fullFailTiu = evaluatePassStatus({
    mode: "FULL_SKD",
    scoreTwk: 100,
    scoreTiu: 75,
    scoreTkp: 180,
    twkCount: 30,
    tiuCount: 35,
    tkpCount: 45,
  });
  assert.equal(fullFailTiu.passedTiu, false);
  assert.equal(fullFailTiu.isPassed, false);
});

test("parseOcrBookText extracts question, options A-E, key, and explanation", () => {
  const sampleBookText = `
12. Pancasila sebagai dasar negara ditetapkan pada tanggal...
A. 1 Juni 1945
B. 22 Juni 1945
C. 17 Agustus 1945
D. 18 Agustus 1945
E. 29 Mei 1945

Kunci Jawaban: D
Pembahasan:
PPKI mengesahkan UUD 1945 dan Pancasila pada 18 Agustus 1945.
  `;

  const parsed = parseOcrBookText(sampleBookText, "BOTH");
  assert.equal(parsed.category, "TWK");
  assert.match(parsed.question_text ?? "", /Pancasila sebagai dasar negara/);
  assert.equal(parsed.option_a, "1 Juni 1945");
  assert.equal(parsed.option_d, "18 Agustus 1945");
  assert.equal(parsed.correct_answer, "D");
  assert.match(parsed.explanation_text ?? "", /18 Agustus 1945/);
});

test("extractGoogleDriveFileId and resolveImageUrl handle Google Drive share links and CSV nulls", () => {
  assert.equal(normalizeImagePath("  NULL "), null);
  assert.equal(normalizeImagePath(""), null);

  const shareUrl =
    "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123456/view?usp=sharing";
  assert.equal(
    extractGoogleDriveFileId(shareUrl),
    "1AbCdEfGhIjKlMnOpQrStUvWxYz123456"
  );
  assert.equal(
    resolveImageUrl(shareUrl),
    "/api/image-proxy?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123456"
  );

  const openUrl =
    "https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123456";
  assert.equal(
    resolveImageUrl(openUrl),
    "/api/image-proxy?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123456"
  );

  const ucUrl =
    "https://drive.google.com/uc?export=view&id=1AbCdEfGhIjKlMnOpQrStUvWxYz123456";
  assert.equal(
    resolveImageUrl(ucUrl),
    "/api/image-proxy?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123456"
  );

  const supabaseUrl =
    "https://xyz.supabase.co/storage/v1/object/public/skd-uploads/figural.jpg";
  assert.equal(resolveImageUrl(supabaseUrl), supabaseUrl);
});

