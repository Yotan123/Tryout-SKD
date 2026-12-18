import type {
  DashboardStats,
  OptionKey,
  Question,
  QuestionCategory,
  SessionMode,
  SessionQuestionView,
  TkpScores,
  TryoutSession,
} from "@/types/skd";
import { STARTER_QUESTIONS } from "./seed-data";
import {
  calculateQuestionScore,
  evaluatePassStatus,
  FULL_SKD_COUNTS,
  FULL_SKD_DURATION_SECONDS,
  normalizeImagePath,
  PASSING_GRADES,
} from "./skd-utils";
import { getSupabaseAdmin } from "./supabase";

let seedPromise: Promise<void> | null = null;

function parseTkpScores(raw: unknown): TkpScores | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as TkpScores;
    } catch {
      return null;
    }
  }
  if (typeof raw === "object") {
    return raw as TkpScores;
  }
  return null;
}

function parseQuestionRow(
  row: Record<string, unknown>,
  stats?: { attempt_count: number; wrong_count: number }
): Question {
  return {
    id: Number(row.id),
    category: row.category as QuestionCategory,
    sub_topic: (row.sub_topic as string | null) ?? null,
    question_text: String(row.question_text),
    question_image_path: normalizeImagePath(row.question_image_path),
    option_a: String(row.option_a),
    option_b: String(row.option_b),
    option_c: String(row.option_c),
    option_d: String(row.option_d),
    option_e: String(row.option_e),
    correct_answer: (row.correct_answer as OptionKey | null) ?? null,
    tkp_scores: parseTkpScores(row.tkp_scores),
    explanation_text: (row.explanation_text as string | null) ?? null,
    explanation_image_path: normalizeImagePath(row.explanation_image_path),
    is_sample: row.is_sample !== undefined ? Number(row.is_sample) : 0,
    created_at: String(row.created_at),
    attempt_count: stats?.attempt_count,
    wrong_count: stats?.wrong_count,
  };
}

function parseSessionRow(
  row: Record<string, unknown>,
  counts?: {
    question_count: number;
    twk_count: number;
    tiu_count: number;
    tkp_count: number;
  }
): TryoutSession {
  return {
    id: Number(row.id),
    user_id: row.user_id !== null && row.user_id !== undefined ? Number(row.user_id) : null,
    session_name: String(row.session_name),
    mode: row.mode as SessionMode,
    status: (row.status as "IN_PROGRESS" | "COMPLETED") ?? "COMPLETED",
    duration_seconds: Number(row.duration_seconds),
    started_at: String(row.started_at),
    completed_at: row.completed_at ? String(row.completed_at) : null,
    score_twk: Number(row.score_twk ?? 0),
    score_tiu: Number(row.score_tiu ?? 0),
    score_tkp: Number(row.score_tkp ?? 0),
    total_score: Number(row.total_score ?? 0),
    is_passed: Boolean(row.is_passed),
    question_count: counts?.question_count ?? Number(row.question_count ?? 0),
    twk_count: counts?.twk_count ?? Number(row.twk_count ?? 0),
    tiu_count: counts?.tiu_count ?? Number(row.tiu_count ?? 0),
    tkp_count: counts?.tkp_count ?? Number(row.tkp_count ?? 0),
  };
}

async function ensureStarterSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    const supabase = getSupabaseAdmin();
    const { data: metaRow, error: metaErr } = await supabase
      .from("app_meta")
      .select("value")
      .eq("key", "starter_seeded_v1")
      .maybeSingle();

    if (metaErr) {
      throw new Error(
        `Gagal membaca tabel app_meta di Supabase: ${metaErr.message}`
      );
    }

    if (metaRow) return;

    const { count, error: countErr } = await supabase
      .from("questions")
      .select("id", { count: "exact", head: true });

    if (countErr) {
      throw new Error(
        `Gagal membaca tabel questions di Supabase: ${countErr.message}`
      );
    }

    if ((count ?? 0) === 0) {
      await insertStarterQuestions();
    }

    await supabase
      .from("app_meta")
      .upsert({ key: "starter_seeded_v1", value: "1" }, { onConflict: "key" });
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}

export async function insertStarterQuestions(): Promise<number> {
  const supabase = getSupabaseAdmin();
  const rows = STARTER_QUESTIONS.map((q) => ({
    category: q.category,
    sub_topic: q.sub_topic,
    question_text: q.question_text,
    question_image_path: null,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    option_e: q.option_e,
    correct_answer: q.correct_answer,
    tkp_scores: q.tkp_scores,
    explanation_text: q.explanation_text,
    explanation_image_path: null,
    is_sample: 1,
  }));

  const { data, error } = await supabase
    .from("questions")
    .insert(rows)
    .select("id");

  if (error) {
    throw new Error(`Gagal memuat soal contoh ke Supabase: ${error.message}`);
  }
  return data?.length ?? rows.length;
}

export async function listQuestions(
  filters?: {
    category?: QuestionCategory | "ALL";
    status?: "ALL" | "ATTEMPTED" | "UNATTEMPTED" | "OFTEN_WRONG";
    search?: string;
  },
  userId?: number
): Promise<Question[]> {
  await ensureStarterSeeded();
  const supabase = getSupabaseAdmin();

  const { data: qRows, error: qErr } = await supabase
    .from("questions")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (qErr) {
    throw new Error(`Gagal mengambil daftar soal: ${qErr.message}`);
  }

  let sessQuery = supabase
    .from("tryout_sessions")
    .select("id")
    .eq("status", "COMPLETED");

  if (userId !== undefined) {
    sessQuery = sessQuery.eq("user_id", userId);
  }

  const { data: completedSessions } = await sessQuery;

  const completedIds = (completedSessions ?? []).map((s) => Number(s.id));
  const statsMap = new Map<number, { attempt_count: number; wrong_count: number }>();
  const qCategoryMap = new Map<number, QuestionCategory>();
  for (const row of qRows ?? []) {
    qCategoryMap.set(Number(row.id), row.category as QuestionCategory);
  }

  if (completedIds.length > 0) {
    const { data: answers } = await supabase
      .from("session_answers")
      .select("question_id, user_answer, score_earned")
      .in("session_id", completedIds);

    for (const ans of answers ?? []) {
      if (!ans.user_answer) continue;
      const qId = Number(ans.question_id);
      const cat = qCategoryMap.get(qId);
      const score = Number(ans.score_earned ?? 0);
      const entry = statsMap.get(qId) ?? { attempt_count: 0, wrong_count: 0 };
      entry.attempt_count += 1;
      const isWrongOrLow = cat === "TKP" ? score <= 3 : score === 0;
      if (isWrongOrLow) entry.wrong_count += 1;
      statsMap.set(qId, entry);
    }
  }

  let items = (qRows ?? []).map((row) =>
    parseQuestionRow(
      row as Record<string, unknown>,
      statsMap.get(Number(row.id)) ?? { attempt_count: 0, wrong_count: 0 }
    )
  );

  if (filters?.category && filters.category !== "ALL") {
    items = items.filter((q) => q.category === filters.category);
  }

  if (filters?.status === "ATTEMPTED") {
    items = items.filter((q) => (q.attempt_count ?? 0) > 0);
  } else if (filters?.status === "UNATTEMPTED") {
    items = items.filter((q) => (q.attempt_count ?? 0) === 0);
  } else if (filters?.status === "OFTEN_WRONG") {
    items = items.filter((q) => (q.wrong_count ?? 0) > 0);
  }

  if (filters?.search && filters.search.trim()) {
    const qLower = filters.search.trim().toLowerCase();
    items = items.filter(
      (q) =>
        q.question_text.toLowerCase().includes(qLower) ||
        (q.sub_topic ?? "").toLowerCase().includes(qLower) ||
        q.option_a.toLowerCase().includes(qLower) ||
        q.option_b.toLowerCase().includes(qLower) ||
        q.option_c.toLowerCase().includes(qLower) ||
        q.option_d.toLowerCase().includes(qLower) ||
        q.option_e.toLowerCase().includes(qLower) ||
        (q.explanation_text ?? "").toLowerCase().includes(qLower)
    );
  }

  return items;
}

export async function getQuestionById(id: number): Promise<Question | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal membaca soal #${id}: ${error.message}`);
  }
  return data ? parseQuestionRow(data as Record<string, unknown>) : null;
}

export interface CreateQuestionInput {
  category: QuestionCategory;
  sub_topic?: string | null;
  question_text: string;
  question_image_path?: string | null;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer?: OptionKey | null;
  tkp_scores?: TkpScores | null;
  explanation_text?: string | null;
  explanation_image_path?: string | null;
}

export async function createQuestion(
  input: CreateQuestionInput
): Promise<Question> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("questions")
    .insert({
      category: input.category,
      sub_topic: input.sub_topic?.trim() || null,
      question_text: input.question_text.trim(),
      question_image_path: normalizeImagePath(input.question_image_path),
      option_a: input.option_a.trim(),
      option_b: input.option_b.trim(),
      option_c: input.option_c.trim(),
      option_d: input.option_d.trim(),
      option_e: input.option_e.trim(),
      correct_answer:
        input.category === "TKP" ? null : input.correct_answer || "A",
      tkp_scores:
        input.category === "TKP" && input.tkp_scores ? input.tkp_scores : null,
      explanation_text: input.explanation_text?.trim() || null,
      explanation_image_path: normalizeImagePath(input.explanation_image_path),
      is_sample: 0,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal menyimpan soal ke Supabase: ${error?.message ?? "Unknown error"}`
    );
  }
  return parseQuestionRow(data as Record<string, unknown>);
}

export async function updateQuestion(
  id: number,
  input: Partial<CreateQuestionInput>
): Promise<Question | null> {
  const existing = await getQuestionById(id);
  if (!existing) return null;

  const nextCategory = input.category ?? existing.category;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("questions")
    .update({
      category: nextCategory,
      sub_topic:
        input.sub_topic !== undefined
          ? input.sub_topic?.trim() || null
          : existing.sub_topic,
      question_text:
        input.question_text !== undefined
          ? input.question_text.trim()
          : existing.question_text,
      question_image_path:
        input.question_image_path !== undefined
          ? normalizeImagePath(input.question_image_path)
          : existing.question_image_path,
      option_a:
        input.option_a !== undefined
          ? input.option_a.trim()
          : existing.option_a,
      option_b:
        input.option_b !== undefined
          ? input.option_b.trim()
          : existing.option_b,
      option_c:
        input.option_c !== undefined
          ? input.option_c.trim()
          : existing.option_c,
      option_d:
        input.option_d !== undefined
          ? input.option_d.trim()
          : existing.option_d,
      option_e:
        input.option_e !== undefined
          ? input.option_e.trim()
          : existing.option_e,
      correct_answer:
        nextCategory === "TKP"
          ? null
          : (input.correct_answer ?? existing.correct_answer ?? "A"),
      tkp_scores:
        nextCategory === "TKP"
          ? (input.tkp_scores ??
            existing.tkp_scores ?? { A: 5, B: 4, C: 3, D: 2, E: 1 })
          : null,
      explanation_text:
        input.explanation_text !== undefined
          ? input.explanation_text?.trim() || null
          : existing.explanation_text,
      explanation_image_path:
        input.explanation_image_path !== undefined
          ? normalizeImagePath(input.explanation_image_path)
          : existing.explanation_image_path,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal memperbarui soal #${id}: ${error?.message ?? "Unknown error"}`
    );
  }
  return parseQuestionRow(data as Record<string, unknown>);
}

export async function deleteQuestion(id: number): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("questions")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Gagal menghapus soal #${id}: ${error.message}`);
  }
  return (data?.length ?? 0) > 0;
}

export async function deleteSampleQuestions(): Promise<number> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("questions")
    .delete()
    .eq("is_sample", 1)
    .select("id");

  if (error) {
    throw new Error(`Gagal menghapus soal contoh: ${error.message}`);
  }
  return data?.length ?? 0;
}

export async function listTryoutSessions(userId: number): Promise<TryoutSession[]> {
  const supabase = getSupabaseAdmin();
  const { data: sessionRows, error: sessErr } = await supabase
    .from("tryout_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("id", { ascending: false });

  if (sessErr) {
    throw new Error(`Gagal memuat riwayat tryout: ${sessErr.message}`);
  }

  if (!sessionRows || sessionRows.length === 0) return [];

  const sessionIds = sessionRows.map((s) => Number(s.id));
  const { data: answerRows } = await supabase
    .from("session_answers")
    .select("session_id, question_id, questions(category)")
    .in("session_id", sessionIds);

  const countMap = new Map<
    number,
    { question_count: number; twk_count: number; tiu_count: number; tkp_count: number }
  >();

  for (const row of answerRows ?? []) {
    const sid = Number(row.session_id);
    const entry = countMap.get(sid) ?? {
      question_count: 0,
      twk_count: 0,
      tiu_count: 0,
      tkp_count: 0,
    };
    entry.question_count += 1;

    const qObj = row.questions as
      | { category?: QuestionCategory }
      | Array<{ category?: QuestionCategory }>
      | null;
    const cat = Array.isArray(qObj) ? qObj[0]?.category : qObj?.category;
    if (cat === "TWK") entry.twk_count += 1;
    else if (cat === "TIU") entry.tiu_count += 1;
    else if (cat === "TKP") entry.tkp_count += 1;

    countMap.set(sid, entry);
  }

  return sessionRows.map((row) =>
    parseSessionRow(
      row as Record<string, unknown>,
      countMap.get(Number(row.id))
    )
  );
}

export async function getQuestionCategoryCounts(): Promise<{
  totalQuestions: number;
  countsByCategory: Record<QuestionCategory, number>;
}> {
  await ensureStarterSeeded();
  const supabase = getSupabaseAdmin();

  const { data: qCats, error: catErr } = await supabase
    .from("questions")
    .select("category");

  if (catErr) {
    throw new Error(`Gagal menghitung kategori soal: ${catErr.message}`);
  }

  const countsByCategory: Record<QuestionCategory, number> = {
    TWK: 0,
    TIU: 0,
    TKP: 0,
  };
  for (const row of qCats ?? []) {
    const cat = row.category as QuestionCategory;
    if (countsByCategory[cat] !== undefined) {
      countsByCategory[cat] += 1;
    }
  }

  return {
    totalQuestions:
      countsByCategory.TWK + countsByCategory.TIU + countsByCategory.TKP,
    countsByCategory,
  };
}

export async function getDashboardStats(userId: number): Promise<DashboardStats> {
  const { totalQuestions, countsByCategory } = await getQuestionCategoryCounts();

  const userSessions = await listTryoutSessions(userId);
  const completedSessions = userSessions.filter((s) => s.status === "COMPLETED");
  const inProgressSession =
    userSessions.find((s) => s.status === "IN_PROGRESS") ?? null;

  const averageScore =
    completedSessions.length > 0
      ? Math.round(
          completedSessions.reduce((acc, s) => acc + s.total_score, 0) /
            completedSessions.length
        )
      : 0;

  return {
    totalQuestions,
    countsByCategory,
    averageScore,
    totalCompletedSessions: completedSessions.length,
    passedSessions: completedSessions.filter((s) => s.is_passed).length,
    recentSessions: userSessions.slice(0, 8),
    inProgressSession,
    passingGrades: PASSING_GRADES,
  };
}

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export interface CreateSessionInput {
  session_name?: string;
  mode: SessionMode;
  categories?: QuestionCategory[];
  question_count?: number;
  duration_minutes?: number;
  prioritize?: "RANDOM" | "UNATTEMPTED" | "WRONG";
}

export async function createTryoutSession(
  input: CreateSessionInput,
  userId: number
): Promise<TryoutSession> {
  const supabase = getSupabaseAdmin();
  // Scoped to userId so UNATTEMPTED/WRONG prioritization reflects ONLY this user's own history
  const allQuestions = await listQuestions(undefined, userId);

  let selectedQuestions: Question[] = [];
  let durationSeconds = FULL_SKD_DURATION_SECONDS;

  const sortPool = (pool: Question[]) => {
    if (input.prioritize === "UNATTEMPTED") {
      const unattempted = pool.filter((q) => (q.attempt_count ?? 0) === 0);
      const rest = pool.filter((q) => (q.attempt_count ?? 0) > 0);
      return [
        ...pickRandom(unattempted, unattempted.length),
        ...pickRandom(rest, rest.length),
      ];
    }
    if (input.prioritize === "WRONG") {
      const wrong = pool.filter((q) => (q.wrong_count ?? 0) > 0);
      const rest = pool.filter((q) => (q.wrong_count ?? 0) === 0);
      return [
        ...pickRandom(wrong, wrong.length),
        ...pickRandom(rest, rest.length),
      ];
    }
    return pickRandom(pool, pool.length);
  };

  if (input.mode === "FULL_SKD") {
    const twk = sortPool(allQuestions.filter((q) => q.category === "TWK")).slice(
      0,
      FULL_SKD_COUNTS.TWK
    );
    const tiu = sortPool(allQuestions.filter((q) => q.category === "TIU")).slice(
      0,
      FULL_SKD_COUNTS.TIU
    );
    const tkp = sortPool(allQuestions.filter((q) => q.category === "TKP")).slice(
      0,
      FULL_SKD_COUNTS.TKP
    );
    selectedQuestions = [...twk, ...tiu, ...tkp];
    durationSeconds = FULL_SKD_DURATION_SECONDS;
  } else {
    const allowedCategories =
      input.categories && input.categories.length > 0
        ? input.categories
        : (["TWK", "TIU", "TKP"] as QuestionCategory[]);
    const pool = sortPool(
      allQuestions.filter((q) => allowedCategories.includes(q.category))
    );
    const limit = Math.max(1, input.question_count ?? 20);
    selectedQuestions = pool.slice(0, limit);
    const minutes = Math.max(
      1,
      input.duration_minutes ?? Math.max(5, selectedQuestions.length)
    );
    durationSeconds = minutes * 60;
  }

  if (selectedQuestions.length === 0) {
    throw new Error(
      "Bank soal masih kosong untuk kategori yang dipilih. Hubungi Admin untuk menambahkan soal terlebih dahulu."
    );
  }

  const defaultName =
    input.mode === "FULL_SKD"
      ? `Simulasi SKD (${selectedQuestions.length} Soal)`
      : `Latihan Fokus (${selectedQuestions.length} Soal)`;

  const startedAtIso = new Date().toISOString();

  const { data: createdSess, error: sessErr } = await supabase
    .from("tryout_sessions")
    .insert({
      user_id: userId,
      session_name: input.session_name?.trim() || defaultName,
      mode: input.mode,
      status: "IN_PROGRESS",
      duration_seconds: durationSeconds,
      started_at: startedAtIso,
    })
    .select("*")
    .single();

  if (sessErr || !createdSess) {
    throw new Error(
      `Gagal membuat sesi tryout: ${sessErr?.message ?? "Unknown error"}`
    );
  }

  const sessionId = Number(createdSess.id);
  const answerRows = selectedQuestions.map((q, idx) => ({
    session_id: sessionId,
    question_id: q.id,
    question_order: idx + 1,
    user_answer: null,
    is_doubtful: false,
    score_earned: 0,
  }));

  const { error: ansErr } = await supabase
    .from("session_answers")
    .insert(answerRows);

  if (ansErr) {
    await supabase.from("tryout_sessions").delete().eq("id", sessionId);
    throw new Error(`Gagal menyimpan daftar soal sesi: ${ansErr.message}`);
  }

  const detail = await getSessionDetail(sessionId, userId);
  if (!detail) {
    throw new Error("Gagal membaca sesi tryout.");
  }
  return detail.session;
}

export async function getSessionDetail(
  sessionId: number,
  userId: number
): Promise<{
  session: TryoutSession;
  questions: SessionQuestionView[];
} | null> {
  const supabase = getSupabaseAdmin();

  const { data: sessionRow, error: sessErr } = await supabase
    .from("tryout_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessErr) {
    throw new Error(`Gagal membaca sesi #${sessionId}: ${sessErr.message}`);
  }
  if (!sessionRow) return null;

  const { data: answerRows, error: ansErr } = await supabase
    .from("session_answers")
    .select(
      "question_order, user_answer, is_doubtful, score_earned, questions(*)"
    )
    .eq("session_id", sessionId)
    .order("question_order", { ascending: true })
    .order("id", { ascending: true });

  if (ansErr) {
    throw new Error(`Gagal membaca soal sesi #${sessionId}: ${ansErr.message}`);
  }

  let twkCount = 0;
  let tiuCount = 0;
  let tkpCount = 0;

  const questions: SessionQuestionView[] = [];
  for (const row of answerRows ?? []) {
    const qRaw = Array.isArray(row.questions)
      ? row.questions[0]
      : row.questions;
    if (!qRaw) continue;
    const parsedQ = parseQuestionRow(qRaw as Record<string, unknown>);
    if (parsedQ.category === "TWK") twkCount++;
    else if (parsedQ.category === "TIU") tiuCount++;
    else tkpCount++;

    questions.push({
      ...parsedQ,
      question_order: Number(row.question_order),
      user_answer: (row.user_answer as OptionKey | null) ?? null,
      is_doubtful: Boolean(row.is_doubtful),
      score_earned: Number(row.score_earned ?? 0),
    });
  }

  return {
    session: parseSessionRow(sessionRow as Record<string, unknown>, {
      question_count: questions.length,
      twk_count: twkCount,
      tiu_count: tiuCount,
      tkp_count: tkpCount,
    }),
    questions,
  };
}

export async function saveSessionAnswer(params: {
  sessionId: number;
  userId: number;
  questionId: number;
  userAnswer?: OptionKey | null;
  isDoubtful?: boolean;
}): Promise<{ ok: boolean; score_earned: number }> {
  const supabase = getSupabaseAdmin();

  const { data: session } = await supabase
    .from("tryout_sessions")
    .select("status")
    .eq("id", params.sessionId)
    .eq("user_id", params.userId)
    .maybeSingle();

  if (!session || session.status === "COMPLETED") {
    throw new Error("Sesi tryout tidak ditemukan atau sudah selesai.");
  }

  const question = await getQuestionById(params.questionId);
  if (!question) {
    throw new Error("Soal tidak ditemukan.");
  }

  const { data: currentAnswerRow } = await supabase
    .from("session_answers")
    .select("user_answer, is_doubtful")
    .eq("session_id", params.sessionId)
    .eq("question_id", params.questionId)
    .maybeSingle();

  if (!currentAnswerRow) {
    throw new Error("Soal tidak terdaftar pada sesi ini.");
  }

  const nextAnswer =
    params.userAnswer !== undefined
      ? params.userAnswer
      : ((currentAnswerRow.user_answer as OptionKey | null) ?? null);
  const nextDoubtful =
    params.isDoubtful !== undefined
      ? params.isDoubtful
      : Boolean(currentAnswerRow.is_doubtful);

  const scoreEarned = calculateQuestionScore(question, nextAnswer);

  const { error: updateErr } = await supabase
    .from("session_answers")
    .update({
      user_answer: nextAnswer,
      is_doubtful: nextDoubtful,
      score_earned: scoreEarned,
    })
    .eq("session_id", params.sessionId)
    .eq("question_id", params.questionId);

  if (updateErr) {
    throw new Error(`Gagal menyimpan jawaban: ${updateErr.message}`);
  }

  return { ok: true, score_earned: scoreEarned };
}

export async function completeTryoutSession(
  sessionId: number,
  userId: number
): Promise<TryoutSession> {
  const supabase = getSupabaseAdmin();
  const detail = await getSessionDetail(sessionId, userId);
  if (!detail) {
    throw new Error("Sesi tryout tidak ditemukan.");
  }

  if (detail.session.status === "COMPLETED") {
    return detail.session;
  }

  let scoreTwk = 0;
  let scoreTiu = 0;
  let scoreTkp = 0;
  let twkCount = 0;
  let tiuCount = 0;
  let tkpCount = 0;

  const updatePromises: Array<PromiseLike<unknown>> = [];

  for (const item of detail.questions) {
    const score = calculateQuestionScore(item, item.user_answer);
    if (score !== item.score_earned) {
      updatePromises.push(
        supabase
          .from("session_answers")
          .update({ score_earned: score })
          .eq("session_id", sessionId)
          .eq("question_id", item.id)
      );
    }

    if (item.category === "TWK") {
      twkCount++;
      scoreTwk += score;
    } else if (item.category === "TIU") {
      tiuCount++;
      scoreTiu += score;
    } else {
      tkpCount++;
      scoreTkp += score;
    }
  }

  if (updatePromises.length > 0) {
    await Promise.all(updatePromises);
  }

  const totalScore = scoreTwk + scoreTiu + scoreTkp;
  const passEval = evaluatePassStatus({
    mode: detail.session.mode,
    scoreTwk,
    scoreTiu,
    scoreTkp,
    twkCount,
    tiuCount,
    tkpCount,
  });

  const { error: completeErr } = await supabase
    .from("tryout_sessions")
    .update({
      status: "COMPLETED",
      score_twk: scoreTwk,
      score_tiu: scoreTiu,
      score_tkp: scoreTkp,
      total_score: totalScore,
      is_passed: passEval.isPassed,
      completed_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
    .eq("user_id", userId);

  if (completeErr) {
    throw new Error(`Gagal menyelesaikan sesi: ${completeErr.message}`);
  }

  const updated = await getSessionDetail(sessionId, userId);
  if (!updated) {
    throw new Error("Gagal memuat hasil tryout.");
  }
  return updated.session;
}

export async function deleteTryoutSession(
  sessionId: number,
  userId: number
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tryout_sessions")
    .delete()
    .eq("id", sessionId)
    .eq("user_id", userId)
    .select("id");

  if (error) {
    throw new Error(`Gagal menghapus sesi #${sessionId}: ${error.message}`);
  }
  return (data?.length ?? 0) > 0;
}
