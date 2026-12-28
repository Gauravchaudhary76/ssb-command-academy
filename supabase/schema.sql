-- Vanguard SSB Academy - Supabase / PostgreSQL Reference Schema
-- Equivalent tables are automatically provisioned in built-in SQLite (node:sqlite)
-- when running in zero-config local mode.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'CDS',
  prep_level TEXT NOT NULL DEFAULT 'Intermediate',
  target_board TEXT NOT NULL DEFAULT '21 SSB Bhopal',
  daily_hours REAL NOT NULL DEFAULT 2.5,
  available_days INTEGER NOT NULL DEFAULT 15,
  weak_areas_json TEXT NOT NULL DEFAULT '["GTO Tasks","Personal Interview"]',
  streak_count INTEGER NOT NULL DEFAULT 1,
  last_active_date TEXT,
  privacy_share_analytics INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_settings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'local',
  model TEXT NOT NULL DEFAULT 'adaptive-io-v2',
  encrypted_api_key TEXT,
  voice_enabled INTEGER NOT NULL DEFAULT 1,
  webcam_enabled INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS piq_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  dob TEXT NOT NULL DEFAULT '',
  state_district TEXT NOT NULL DEFAULT '',
  father_occupation TEXT NOT NULL DEFAULT '',
  mother_occupation TEXT NOT NULL DEFAULT '',
  siblings TEXT NOT NULL DEFAULT '',
  education_json TEXT NOT NULL DEFAULT '[]',
  hobbies TEXT NOT NULL DEFAULT '',
  sports TEXT NOT NULL DEFAULT '',
  extracurricular TEXT NOT NULL DEFAULT '',
  achievements TEXT NOT NULL DEFAULT '',
  ncc_experience TEXT NOT NULL DEFAULT '',
  leadership_roles TEXT NOT NULL DEFAULT '',
  why_armed_forces TEXT NOT NULL DEFAULT '',
  strengths TEXT NOT NULL DEFAULT '',
  weaknesses TEXT NOT NULL DEFAULT '',
  daily_routine TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS practice_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module TEXT NOT NULL,
  sub_type TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Intermediate',
  score REAL NOT NULL DEFAULT 0,
  max_score REAL NOT NULL DEFAULT 100,
  duration_sec INTEGER NOT NULL DEFAULT 0,
  responses_json TEXT NOT NULL DEFAULT '{}',
  feedback_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ppdt_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_id TEXT NOT NULL,
  image_title TEXT NOT NULL,
  characters_json TEXT NOT NULL DEFAULT '[]',
  action TEXT NOT NULL DEFAULT '',
  story TEXT NOT NULL DEFAULT '',
  narration_transcript TEXT NOT NULL DEFAULT '',
  gd_notes TEXT NOT NULL DEFAULT '',
  feedback_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS psych_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_type TEXT NOT NULL,
  prompt_id TEXT NOT NULL,
  response_json TEXT NOT NULL DEFAULT '{}',
  feedback_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS interview_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL DEFAULT 'text',
  entry_type TEXT NOT NULL DEFAULT 'CDS',
  difficulty TEXT NOT NULL DEFAULT 'Intermediate',
  target_duration_min INTEGER NOT NULL DEFAULT 30,
  status TEXT NOT NULL DEFAULT 'in_progress',
  duration_sec INTEGER NOT NULL DEFAULT 0,
  transcript_json TEXT NOT NULL DEFAULT '[]',
  evaluation_json TEXT NOT NULL DEFAULT '{}',
  piq_snapshot_json TEXT NOT NULL DEFAULT '{}',
  audio_recording_url TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS gto_simulations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sim_type TEXT NOT NULL,
  title TEXT NOT NULL,
  score REAL NOT NULL DEFAULT 0,
  duration_sec INTEGER NOT NULL DEFAULT 0,
  transcript_json TEXT NOT NULL DEFAULT '[]',
  submission_json TEXT NOT NULL DEFAULT '{}',
  feedback_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS study_plans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  duration_days INTEGER NOT NULL DEFAULT 15,
  entry_type TEXT NOT NULL,
  prep_level TEXT NOT NULL,
  daily_hours REAL NOT NULL,
  weak_areas_json TEXT NOT NULL DEFAULT '[]',
  tasks_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_questions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS personality_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_area TEXT NOT NULL,
  exercise_title TEXT NOT NULL,
  response_text TEXT NOT NULL,
  duration_sec INTEGER NOT NULL DEFAULT 0,
  self_rating INTEGER NOT NULL DEFAULT 3,
  ai_feedback_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS live_briefings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  key_facts_json TEXT NOT NULL DEFAULT '[]',
  published_date TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  fetched_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dynamic_questions (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Intermediate',
  payload_json TEXT NOT NULL,
  source_title TEXT,
  source_url TEXT,
  created_at TEXT NOT NULL
);
