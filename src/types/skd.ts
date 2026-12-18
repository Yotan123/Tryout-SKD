export type UserRole = "user" | "admin";

export interface AuthUser {
  id: number;
  username: string;
  full_name: string;
  role: UserRole;
}

export type QuestionCategory = "TWK" | "TIU" | "TKP";

export type OptionKey = "A" | "B" | "C" | "D" | "E";

export type TkpScores = Record<OptionKey, number>;

export interface Question {
  id: number;
  category: QuestionCategory;
  sub_topic: string | null;
  question_text: string;
  question_image_path: string | null;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: OptionKey | null;
  tkp_scores: TkpScores | null;
  explanation_text: string | null;
  explanation_image_path: string | null;
  is_sample?: number;
  created_at: string;
  // Computed stats in Bank Soal / per-user selection
  attempt_count?: number;
  wrong_count?: number;
}

export type SessionMode = "FULL_SKD" | "CUSTOM";
export type SessionStatus = "IN_PROGRESS" | "COMPLETED";

export interface TryoutSession {
  id: number;
  user_id?: number | null;
  session_name: string;
  mode: SessionMode;
  status: SessionStatus;
  duration_seconds: number;
  started_at: string;
  completed_at: string | null;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  is_passed: boolean;
  question_count: number;
  twk_count: number;
  tiu_count: number;
  tkp_count: number;
}

export interface SessionAnswer {
  id: number;
  session_id: number;
  question_id: number;
  question_order: number;
  user_answer: OptionKey | null;
  is_doubtful: boolean;
  score_earned: number;
}

export interface SessionQuestionView extends Question {
  question_order: number;
  user_answer: OptionKey | null;
  is_doubtful: boolean;
  score_earned: number;
}

export interface DashboardStats {
  totalQuestions: number;
  countsByCategory: Record<QuestionCategory, number>;
  averageScore: number;
  totalCompletedSessions: number;
  passedSessions: number;
  recentSessions: TryoutSession[];
  inProgressSession: TryoutSession | null;
  passingGrades: {
    TWK: number;
    TIU: number;
    TKP: number;
  };
}
