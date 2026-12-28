import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { generateStudyPlanTasks } from "./study-plan";

function resolveDataDir(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "vanguard-ssb-data");
  }
  const localDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    fs.accessSync(localDir, fs.constants.W_OK);
    return localDir;
  } catch {
    return path.join(os.tmpdir(), "vanguard-ssb-data");
  }
}

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dataDir = resolveDataDir();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "ssb-academy.sqlite");

  const db = new DatabaseSync(dbPath);
  db.exec(process.env.VERCEL ? "PRAGMA journal_mode = DELETE;" : "PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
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
      mode TEXT NOT NULL DEFAULT 'challenge',
      audio_recording_url TEXT,
      metrics_json TEXT NOT NULL DEFAULT '{}',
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
  `);

  ensureColumn(db, "interview_sessions", "difficulty", "TEXT NOT NULL DEFAULT 'Intermediate'");
  ensureColumn(db, "interview_sessions", "target_duration_min", "INTEGER NOT NULL DEFAULT 30");
  ensureColumn(db, "interview_sessions", "audio_recording_url", "TEXT");
  ensureColumn(db, "personality_logs", "mode", "TEXT NOT NULL DEFAULT 'challenge'");
  ensureColumn(db, "personality_logs", "audio_recording_url", "TEXT");
  ensureColumn(db, "personality_logs", "metrics_json", "TEXT NOT NULL DEFAULT '{}'");

  seedDemoCadet(db);
  dbInstance = db;
  return db;
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

function seedDemoCadet(db: DatabaseSync) {
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("cadet@ssbacademy.in") as { id: string } | undefined;

  if (existing) return;

  const demoId = "demo-cadet-001";
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const hash = bcrypt.hashSync("Cadet@2026", 10);

  db.prepare(`
    INSERT INTO users (
      id, email, name, password_hash, entry_type, prep_level, target_board,
      daily_hours, available_days, weak_areas_json, streak_count, last_active_date,
      privacy_share_analytics, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    demoId,
    "cadet@ssbacademy.in",
    "Arjun Deshmukh",
    hash,
    "CDS",
    "Intermediate",
    "21 SSB Bhopal",
    2.5,
    15,
    JSON.stringify(["GTO Tasks", "Personal Interview", "WAT Speed"]),
    6,
    todayStr,
    0,
    new Date(now.getTime() - 6 * 86400000).toISOString()
  );

  db.prepare(`
    INSERT INTO ai_settings (user_id, provider, model, encrypted_api_key, voice_enabled, webcam_enabled, updated_at)
    VALUES (?, 'local', 'adaptive-io-v2', NULL, 1, 0, ?)
  `).run(demoId, now.toISOString());

  db.prepare(`
    INSERT INTO piq_profiles (
      user_id, full_name, dob, state_district, father_occupation, mother_occupation,
      siblings, education_json, hobbies, sports, extracurricular, achievements,
      ncc_experience, leadership_roles, why_armed_forces, strengths, weaknesses,
      daily_routine, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    demoId,
    "Arjun Deshmukh",
    "2003-08-14",
    "Pune, Maharashtra",
    "Senior Mechanical Engineer (State Irrigation Dept)",
    "High School Mathematics Teacher",
    "1 younger sister (B.Sc. Nursing 2nd year)",
    JSON.stringify([
      {
        level: "10th",
        institution: "Kendriya Vidyalaya Southern Command",
        boardOrUniversity: "CBSE",
        year: "2019",
        percentage: "91.4%",
      },
      {
        level: "12th",
        institution: "Kendriya Vidyalaya Southern Command",
        boardOrUniversity: "CBSE",
        year: "2021",
        percentage: "88.2%",
      },
      {
        level: "Graduation (B.Tech Mech)",
        institution: "COEP Technological University, Pune",
        boardOrUniversity: "SPPU",
        year: "2025",
        percentage: "8.24 CGPA",
      },
    ]),
    "Long-distance running, reading military history, Trekking in Sahyadris",
    "Cross-country athletics (university team), Badminton",
    "College Robotics & Rover Club coordinator; annual blood donation camp volunteer",
    "2nd place in Inter-University Baja SAE endurance round; NCC C Certificate (B Grade)",
    "NCC Army Wing Senior Under Officer (SUO) - 3 Maharashtra Bn, Attended TSC Camp",
    "Captain of college cross-country squad; Event Lead for 350-participant tech fest",
    "Drawn to operational leadership, field problem-solving, and serving alongside disciplined teams in the Indian Army Corps of Engineers or Infantry.",
    "Calm under deadlines, methodical planner, consistent physical fitness",
    "Sometimes spend excessive time perfecting minor details before delegating; actively setting fixed timeboxes now.",
    "05:30 wake up & 5 km run, 07:30 news & OIR/Psych drill, 09:30 engineering project/revision, 17:00 badminton, 20:00 PIQ & interview prep, 22:30 lights out",
    now.toISOString()
  );

  // Seed sample OIR & quiz attempts over past 6 days
  const sampleAttempts = [
    {
      id: "att-1",
      module: "OIR",
      subType: "Mixed Reasoning",
      difficulty: "Beginner",
      score: 78,
      maxScore: 100,
      durationSec: 420,
      daysAgo: 5,
    },
    {
      id: "att-2",
      module: "OIR",
      subType: "Non-Verbal & Pattern",
      difficulty: "Intermediate",
      score: 84,
      maxScore: 100,
      durationSec: 390,
      daysAgo: 3,
    },
    {
      id: "att-3",
      module: "DEFENCE_QUIZ",
      subType: "Commands & Exercises",
      difficulty: "Intermediate",
      score: 83,
      maxScore: 100,
      durationSec: 180,
      daysAgo: 2,
    },
    {
      id: "att-4",
      module: "GTO_DISCUSSION",
      subType: "GD - Theatre Commands",
      difficulty: "Intermediate",
      score: 80,
      maxScore: 100,
      durationSec: 260,
      daysAgo: 1,
    },
  ];

  const insertAttempt = db.prepare(`
    INSERT INTO practice_attempts (id, user_id, module, sub_type, difficulty, score, max_score, duration_sec, responses_json, feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const a of sampleAttempts) {
    insertAttempt.run(
      a.id,
      demoId,
      a.module,
      a.subType,
      a.difficulty,
      a.score,
      a.maxScore,
      a.durationSec,
      JSON.stringify({ completed: true }),
      JSON.stringify({ note: "Strong accuracy; continue tightening speed on multi-step spatial items." }),
      new Date(now.getTime() - a.daysAgo * 86400000).toISOString()
    );
  }

  // Seed PPDT history
  db.prepare(`
    INSERT INTO ppdt_history (id, user_id, image_id, image_title, characters_json, action, story, narration_transcript, gd_notes, feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "ppdt-seed-1",
    demoId,
    "ppdt-1",
    "Rising Water Near Wooden Footbridge",
    JSON.stringify([{ age: 23, sex: "M", mood: "+" }, { age: 22, sex: "M", mood: "0" }, { age: 45, sex: "M", mood: "-" }]),
    "Organizing safe bamboo-rope crossing and water warning",
    "Raghav, a 23-year-old civil engineering graduate visiting his native village in Konkan, noticed swollen stream water threatening the wooden footbridge used by schoolchildren. With two local youths and the village sarpanch, he inspected the damaged abutment, blocked unsafe heavy traffic using reflective flags, secured sturdy nylon ropes across the safer upstream causeway, and alerted the block office for permanent culvert repair.",
    "Gentlemen, I perceived three characters, main hero Raghav aged 23 in positive mood...",
    "Built consensus around preventive diversion rather than risky wading.",
    JSON.stringify({
      clarityScore: 84,
      structureScore: 86,
      relevanceScore: 88,
      narrationScore: 79,
      summary: "Well-grounded, practical civic action without unrealistic heroics. Keep narration under 55 seconds with crisp opening.",
    }),
    new Date(now.getTime() - 2 * 86400000).toISOString()
  );

  // Seed completed Mock Interview
  db.prepare(`
    INSERT INTO interview_sessions (
      id, user_id, mode, entry_type, status, duration_sec, transcript_json, evaluation_json, piq_snapshot_json, created_at, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "int-seed-1",
    demoId,
    "text",
    "CDS",
    "completed",
    1140,
    JSON.stringify([
      {
        id: "t1",
        role: "io",
        topic: "Personal & PIQ",
        text: "Good morning Arjun. I see you completed Mechanical Engineering at COEP Pune and served as NCC Senior Under Officer. Walk me through your academic journey from Class 10 onwards and tell me one moment as SUO where your squad actually disagreed with your plan.",
        timestamp: new Date(now.getTime() - 86400000).toISOString(),
      },
      {
        id: "t2",
        role: "candidate",
        text: "Good morning Sir. In Class 10 and 12 at KV Southern Command I scored 91.4% and 88.2%, and graduated from COEP with 8.24 CGPA. During our Thal Sainik Camp prep, half the squad wanted extra drill hours instead of map-reading practice because drill felt more visible. I showed them our unit's previous camp score sheet where map-reading cost us 18 points, then split evening slots so both were covered.",
        timestamp: new Date(now.getTime() - 86400000 + 45000).toISOString(),
      },
      {
        id: "t3",
        role: "io",
        topic: "Self-Awareness & Decision Making",
        text: "That is reasonable. Yet in your PIQ you mentioned you sometimes spend too much time perfecting minor details before delegating. How did that habit affect your Baja SAE endurance team, and what happened when things went wrong on track?",
        timestamp: new Date(now.getTime() - 86400000 + 90000).toISOString(),
      },
      {
        id: "t4",
        role: "candidate",
        text: "Sir, during pre-event braking tests I double-checked suspension torque logs myself instead of trusting our junior subsystem lead, which delayed our mock run by 40 minutes. After the team lead flagged the bottleneck, I moved to a checklist sign-off where the junior checked bolts and I audited only critical steering joints.",
        timestamp: new Date(now.getTime() - 86400000 + 140000).toISOString(),
      },
    ]),
    JSON.stringify({
      communicationSkills: 82,
      clarityOfAnswers: 84,
      confidenceInDelivery: 79,
      logicalThinking: 85,
      selfAwareness: 81,
      answerRelevance: 86,
      specificExamples: 84,
      consistencyAcrossAnswers: 83,
      overallReadinessNote:
        "Strong evidence-backed responses anchored in real NCC and engineering milestones. Continue tightening rapid-fire answer pacing.",
      strengths: [
        "Supports claims with specific numbers and named incidents (TSC score sheet, 40-minute Baja bottleneck).",
        "Owns weaknesses candidly without scripted 'perfectionism' cliches.",
      ],
      areasForImprovement: [
        "Practice handling multi-part rapid-fire questions in exact chronological order.",
        "Deepen crisp 30-second briefs on recent Defence Procurement & Theatre Command updates.",
      ],
      personalizedRecommendations: [
        "Run one 12-question rapid-fire IO drill focusing on family, friends, and daily routine.",
        "Review Western & Northern Command locations before your next mock.",
      ],
      contradictionFlags: [],
      disclaimer:
        "Preparation guidance only — generated to support practice reflection, not an official SSB assessment or recommendation prediction.",
    }),
    JSON.stringify({ entryType: "CDS", board: "21 SSB Bhopal" }),
    new Date(now.getTime() - 86400000).toISOString(),
    new Date(now.getTime() - 86400000 + 1140000).toISOString()
  );

  // Seed active 15-day study plan
  const tasks = generateStudyPlanTasks({
    durationDays: 15,
    entryType: "CDS",
    prepLevel: "Intermediate",
    dailyHours: 2.5,
    weakAreas: ["GTO Tasks", "Personal Interview", "WAT Speed"],
  }).map((t, idx) => (idx < 5 ? { ...t, completed: true } : t));

  db.prepare(`
    INSERT INTO study_plans (id, user_id, duration_days, entry_type, prep_level, daily_hours, weak_areas_json, tasks_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "plan-seed-1",
    demoId,
    15,
    "CDS",
    "Intermediate",
    2.5,
    JSON.stringify(["GTO Tasks", "Personal Interview", "WAT Speed"]),
    JSON.stringify(tasks),
    new Date(now.getTime() - 5 * 86400000).toISOString(),
    now.toISOString()
  );

  // Seed saved questions
  const savedInsert = db.prepare(`
    INSERT INTO saved_questions (id, user_id, category, question, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  savedInsert.run(
    "sq-1",
    demoId,
    "Personal Interview",
    "Why Corps of Engineers or Infantry after B.Tech Mechanical instead of a core PSU job?",
    "Highlight desire for field leadership, operational application of engineering in combat support, and team responsibility.",
    now.toISOString()
  );
  savedInsert.run(
    "sq-2",
    demoId,
    "Defence Affairs",
    "Explain the difference between STOBAR and CATOBAR aircraft carrier operations.",
    "INS Vikrant & Vikramaditya use STOBAR (ski-jump + arrestor wires); CATOBAR uses steam/EMALS catapults.",
    now.toISOString()
  );

  // Seed personality logs with speech metrics
  db.prepare(`
    INSERT INTO personality_logs (id, user_id, skill_area, exercise_title, response_text, duration_sec, self_rating, mode, metrics_json, ai_feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "pl-1",
    demoId,
    "Public Speaking",
    "90-Second Extempore Drill (No Fillers)",
    "Discipline is often mistaken for rigid control, yet in mountain trekking and NCC camps I found that shared standards remove hesitation when weather turns unpredictable.",
    84,
    4,
    "public_speaking",
    JSON.stringify({
      wordCount: 25,
      wpm: 122,
      fillerCount: 0,
      fillerWordsFound: [],
      clarityScore: 84,
      grammarNotes: ["Clean active-voice sentence structure."],
      vocabularyScore: 82,
      vocabularyHighlights: ["unpredictable", "hesitation", "standards"],
      pauseConsistency: "Balanced steady pacing",
      overallScore: 83,
      suggestions: ["Pause half a beat before your closing takeaway."],
    }),
    JSON.stringify({
      clarity: 84,
      fillerRisk: "Low",
      tip: "Strong concrete opening; pause half a beat before your closing takeaway.",
    }),
    new Date(now.getTime() - 86400000).toISOString()
  );

  // Seed Virtual GTO Simulation sample
  db.prepare(`
    INSERT INTO gto_simulations (id, user_id, sim_type, title, score, duration_sec, transcript_json, submission_json, feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "gto-seed-1",
    demoId,
    "GPE",
    "Coastal Cyclone Warning & Bridge Crisis",
    82,
    420,
    JSON.stringify([]),
    JSON.stringify({
      priorities: ["1. Stranded fishing boat alert", "2. School bus bridge diversion"],
    }),
    JSON.stringify({
      score: 82,
      timeManagement: "Realistic distance-to-speed calculation.",
      prioritization: "Correctly prioritized life-safety emergencies first.",
      practicality: "Clear sub-group division with rendezvous timing.",
      summary: "Strong GPE triage. Ensure communication channel (Coast Guard / Police) is explicitly named.",
    }),
    new Date(now.getTime() - 2 * 86400000).toISOString()
  );
}
