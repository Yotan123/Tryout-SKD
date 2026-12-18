-- Jalankan script ini di Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'admin')) DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id BIGSERIAL PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('TWK', 'TIU', 'TKP')),
  sub_topic TEXT,
  question_text TEXT NOT NULL,
  question_image_path TEXT,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  option_e TEXT NOT NULL,
  correct_answer TEXT,
  tkp_scores JSONB,
  explanation_text TEXT,
  explanation_image_path TEXT,
  is_sample INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tryout_sessions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES app_users(id) ON DELETE CASCADE,
  session_name TEXT NOT NULL,
  mode TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'IN_PROGRESS',
  duration_seconds INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  score_twk INTEGER NOT NULL DEFAULT 0,
  score_tiu INTEGER NOT NULL DEFAULT 0,
  score_tkp INTEGER NOT NULL DEFAULT 0,
  total_score INTEGER NOT NULL DEFAULT 0,
  is_passed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ
);

-- Aman dijalankan ulang pada database yang sudah memiliki tabel tryout_sessions
ALTER TABLE tryout_sessions
  ADD COLUMN IF NOT EXISTS user_id BIGINT REFERENCES app_users(id) ON DELETE CASCADE;

CREATE TABLE IF NOT EXISTS session_answers (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL REFERENCES tryout_sessions(id) ON DELETE CASCADE,
  question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL DEFAULT 1,
  user_answer TEXT,
  is_doubtful BOOLEAN NOT NULL DEFAULT FALSE,
  score_earned INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_app_users_username ON app_users(username);
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_tryout_sessions_user ON tryout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_session_answers_session ON session_answers(session_id, question_order);
CREATE INDEX IF NOT EXISTS idx_session_answers_question ON session_answers(question_id);

-- Opsional: buat bucket Storage publik untuk gambar soal & pembahasan
INSERT INTO storage.buckets (id, name, public)
VALUES ('skd-uploads', 'skd-uploads', TRUE)
ON CONFLICT (id) DO NOTHING;
