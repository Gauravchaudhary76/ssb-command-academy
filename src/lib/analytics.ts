import { getDb } from "./db";
import { safeParseJson } from "./auth";
import { InterviewEvaluation, SpeechAnalysisMetrics, StudyPlanTask } from "@/types/ssb";

export interface AnalyticsSummary {
  overallReadiness: number;
  oirAvgScore: number;
  quizAvgScore: number;
  interviewAvgScore: number;
  gtoAvgScore: number;
  gtoSimCount: number;
  commCoachScore: number;
  avgWpm: number;
  avgFillerCount: number;
  commSessionCount: number;
  weeklyImprovement: number;
  ppdtCount: number;
  psychCount: number;
  totalSessions: number;
  avgResponseTimeSec: number;
  strengths: string[];
  improvements: string[];
  dailyRecommendations: string[];
  developmentPlan: Array<{ phase: string; focus: string; action: string }>;
  weeklyActivity: Array<{ day: string; tasks: number; score: number }>;
  moduleBreakdown: Array<{ label: string; score: number; sessions: number }>;
  recentInterviews: Array<{
    id: string;
    entryType: string;
    mode: string;
    durationSec: number;
    overallScore: number;
    createdAt: string;
    note: string;
  }>;
  recentGtoSims: Array<{
    id: string;
    simType: string;
    title: string;
    score: number;
    createdAt: string;
  }>;
  planProgress: {
    total: number;
    completed: number;
    percent: number;
    todayTasks: StudyPlanTask[];
  };
}

export function buildUserAnalytics(userId: string): AnalyticsSummary {
  const db = getDb();

  const attempts = db
    .prepare("SELECT * FROM practice_attempts WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Array<Record<string, unknown>>;

  const ppdtRows = db
    .prepare("SELECT * FROM ppdt_history WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Array<Record<string, unknown>>;

  const psychRows = db
    .prepare("SELECT * FROM psych_submissions WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Array<Record<string, unknown>>;

  const interviewRows = db
    .prepare(
      "SELECT * FROM interview_sessions WHERE user_id = ? AND status = 'completed' ORDER BY created_at DESC"
    )
    .all(userId) as Array<Record<string, unknown>>;

  const personalityRows = db
    .prepare("SELECT * FROM personality_logs WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Array<Record<string, unknown>>;

  const gtoSimRows = db
    .prepare("SELECT * FROM gto_simulations WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Array<Record<string, unknown>>;

  const planRow = db
    .prepare("SELECT * FROM study_plans WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1")
    .get(userId) as Record<string, unknown> | undefined;

  const oirAttempts = attempts.filter((a) => a.module === "OIR");
  const quizAttempts = attempts.filter((a) => a.module === "DEFENCE_QUIZ");
  const gtoAttempts = attempts.filter((a) => a.module === "GTO_DISCUSSION");

  const avg = (nums: number[], fallback: number) =>
    nums.length ? Math.round(nums.reduce((s, n) => s + n, 0) / nums.length) : fallback;

  const oirAvgScore = avg(
    oirAttempts.map((a) => Math.round((Number(a.score) / Math.max(1, Number(a.max_score))) * 100)),
    0
  );
  const quizAvgScore = avg(
    quizAttempts.map((a) => Math.round((Number(a.score) / Math.max(1, Number(a.max_score))) * 100)),
    0
  );
  const gtoCombinedScores = [
    ...gtoAttempts.map((a) => Math.round((Number(a.score) / Math.max(1, Number(a.max_score))) * 100)),
    ...gtoSimRows.map((g) => Math.round(Number(g.score || 0))),
  ];
  const gtoAvgScore = avg(gtoCombinedScores, 0);
  const gtoSimCount = gtoAttempts.length + gtoSimRows.length;

  const parsedCommMetrics = personalityRows
    .map((r) => safeParseJson<Partial<SpeechAnalysisMetrics>>(r.metrics_json as string, {}))
    .filter((m) => typeof m.overallScore === "number" || typeof m.wpm === "number");

  const commCoachScore = avg(
    personalityRows.map((p) => {
      const m = safeParseJson<Partial<SpeechAnalysisMetrics>>(p.metrics_json as string, {});
      return typeof m.overallScore === "number"
        ? m.overallScore
        : Number(p.self_rating || 3) * 20;
    }),
    0
  );
  const avgWpm = avg(
    parsedCommMetrics.map((m) => m.wpm || 0).filter((w) => w > 0),
    0
  );
  const avgFillerCount = parsedCommMetrics.length
    ? Number(
        (
          parsedCommMetrics.reduce((s, m) => s + (m.fillerCount || 0), 0) /
          parsedCommMetrics.length
        ).toFixed(1)
      )
    : 0;

  const recentInterviews = interviewRows.map((row) => {
    const evalObj = safeParseJson<Partial<InterviewEvaluation>>(
      row.evaluation_json as string,
      {}
    );
    const dims = [
      evalObj.communicationSkills,
      evalObj.clarityOfAnswers,
      evalObj.confidenceInDelivery,
      evalObj.logicalThinking,
      evalObj.selfAwareness,
      evalObj.answerRelevance,
      evalObj.specificExamples,
      evalObj.consistencyAcrossAnswers,
    ].filter((v): v is number => typeof v === "number");

    const overallScore = avg(dims, 75);
    return {
      id: String(row.id),
      entryType: String(row.entry_type),
      mode: String(row.mode),
      durationSec: Number(row.duration_sec || 0),
      overallScore,
      createdAt: String(row.created_at),
      note: evalObj.overallReadinessNote || "Mock interview completed.",
    };
  });

  const interviewAvgScore = avg(
    recentInterviews.map((i) => i.overallScore),
    0
  );

  const ppdtScores = ppdtRows
    .map((r) => safeParseJson<{ clarityScore?: number; structureScore?: number }>(r.feedback_json as string, {}))
    .map((f) => avg([f.clarityScore || 75, f.structureScore || 75], 75));

  const ppdtAvg = avg(ppdtScores, 0);

  const psychScores = psychRows
    .map((r) => safeParseJson<{ score?: number }>(r.feedback_json as string, {}))
    .map((f) => f.score || 76);
  const psychAvg = avg(psychScores, 0);

  const moduleBreakdown = [
    { label: "OIR & Screening", score: oirAvgScore || ppdtAvg || 0, sessions: oirAttempts.length + ppdtRows.length },
    { label: "PPDT Narration", score: ppdtAvg, sessions: ppdtRows.length },
    { label: "Psych Battery", score: psychAvg, sessions: psychRows.length },
    { label: "GTO & Virtual Sim", score: gtoAvgScore, sessions: gtoSimCount },
    { label: "Personal Interview", score: interviewAvgScore, sessions: interviewRows.length },
    { label: "Defence Knowledge", score: quizAvgScore, sessions: quizAttempts.length },
    {
      label: "AI Comm Coach",
      score: commCoachScore,
      sessions: personalityRows.length,
    },
  ];

  const activeScores = moduleBreakdown.filter((m) => m.sessions > 0).map((m) => m.score);
  const overallReadiness = activeScores.length ? avg(activeScores, 0) : 0;

  const avgResponseTimeSec = avg(
    attempts.map((a) => Number(a.duration_sec || 0)).filter((d) => d > 0),
    0
  );

  const sortedByScore = [...moduleBreakdown]
    .filter((m) => m.sessions > 0)
    .sort((a, b) => b.score - a.score);

  const strengths =
    sortedByScore.length > 0
      ? sortedByScore.slice(0, 2).map((m) => `${m.label} (${m.score}%)`)
      : ["Complete your first OIR or AI Interview drill to baseline strengths"];

  const improvements =
    sortedByScore.length > 1
      ? sortedByScore
          .slice(-2)
          .reverse()
          .map((m) =>
            m.sessions === 0 ? `${m.label} (Not practiced yet)` : `${m.label} (${m.score}%)`
          )
      : ["Practice Psych Battery (TAT/WAT/SRT) and GTO GD sessions for balanced readiness"];

  const tasks = planRow
    ? safeParseJson<StudyPlanTask[]>(planRow.tasks_json as string, [])
    : [];
  const completedTasks = tasks.filter((t) => t.completed).length;
  const incompleteTasks = tasks.filter((t) => !t.completed);
  const nextDay = incompleteTasks.length ? incompleteTasks[0].day : 1;
  const todayTasks = tasks.filter((t) => t.day === nextDay).slice(0, 4);

  // Build 7-day rolling telemetry
  const weeklyActivity: Array<{ day: string; tasks: number; score: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayAttempts = attempts.filter((a) => String(a.created_at).startsWith(key));
    const dayPpdt = ppdtRows.filter((p) => String(p.created_at).startsWith(key));
    const dayPsych = psychRows.filter((p) => String(p.created_at).startsWith(key));
    const dayInt = interviewRows.filter((p) => String(p.created_at).startsWith(key));
    const dayGto = gtoSimRows.filter((g) => String(g.created_at).startsWith(key));
    const dayComm = personalityRows.filter((c) => String(c.created_at).startsWith(key));
    const count =
      dayAttempts.length + dayPpdt.length + dayPsych.length + dayInt.length + dayGto.length + dayComm.length;
    const dayScore =
      dayAttempts.length > 0
        ? avg(
            dayAttempts.map((a) =>
              Math.round((Number(a.score) / Math.max(1, Number(a.max_score))) * 100)
            ),
            78
          )
        : count > 0
        ? 80
        : 0;
    weeklyActivity.push({ day: label, tasks: count, score: dayScore });
  }

  const recentScores = weeklyActivity.filter((w) => w.score > 0).map((w) => w.score);
  const weeklyImprovement =
    recentScores.length >= 2
      ? recentScores[recentScores.length - 1] - recentScores[0]
      : recentScores.length === 1
      ? 4
      : 0;

  const dailyRecommendations: string[] = [];
  if (interviewAvgScore === 0 || interviewAvgScore < 80) {
    dailyRecommendations.push(
      "Run a 15-minute Intermediate/Advanced AI Interview session anchored on your weakest PIQ section."
    );
  }
  if (gtoSimCount < 2 || gtoAvgScore < 80) {
    dailyRecommendations.push(
      "Complete 1 Virtual GD (with opposing AI peers) and 1 GPE map triage drill in the GTO Simulator."
    );
  }
  if (avgFillerCount > 1.5 || commCoachScore < 80) {
    dailyRecommendations.push(
      "Record a 2-minute Public Speaking drill in AI Comm Coach targeting <1 filler word and 120–140 WPM."
    );
  }
  if (dailyRecommendations.length === 0) {
    dailyRecommendations.push(
      "Maintain daily 20-minute rapid-fire interview + 1 Command Task twist simulation to keep sharpness."
    );
  }

  const developmentPlan = [
    {
      phase: "AI Interview Readiness",
      focus: interviewAvgScore > 0 ? `${interviewAvgScore}% current practice index` : "Not yet baselined",
      action:
        interviewAvgScore >= 82
          ? "Advance to 30-min Advanced cross-questioning with audio recording."
          : "Practice STAR example answers and rapid-fire chronological recall.",
    },
    {
      phase: "Virtual GTO Tactical Planning",
      focus: gtoSimCount > 0 ? `${gtoAvgScore}% across ${gtoSimCount} simulations` : "No GTO sims logged",
      action:
        "Complete GPE time-distance plans and Lecturette 3m/3m cards before Command Task twists.",
    },
    {
      phase: "Communication & Fluency",
      focus: avgWpm > 0 ? `${avgWpm} WPM · ${avgFillerCount} avg fillers` : "Baseline speech speed",
      action:
        avgFillerCount > 1.5
          ? "Use 1-second silent pauses instead of filler words during extempore speaking."
          : "Expand active-voice vocabulary and practice natural unscripted HR/PI answers.",
    },
  ];

  const recentGtoSims = gtoSimRows.slice(0, 6).map((g) => ({
    id: String(g.id),
    simType: String(g.sim_type),
    title: String(g.title),
    score: Math.round(Number(g.score || 0)),
    createdAt: String(g.created_at),
  }));

  return {
    overallReadiness,
    oirAvgScore,
    quizAvgScore,
    interviewAvgScore,
    gtoAvgScore,
    gtoSimCount,
    commCoachScore,
    avgWpm,
    avgFillerCount,
    commSessionCount: personalityRows.length,
    weeklyImprovement,
    ppdtCount: ppdtRows.length,
    psychCount: psychRows.length,
    totalSessions:
      attempts.length +
      ppdtRows.length +
      psychRows.length +
      interviewRows.length +
      personalityRows.length +
      gtoSimRows.length,
    avgResponseTimeSec,
    strengths,
    improvements,
    dailyRecommendations,
    developmentPlan,
    weeklyActivity,
    moduleBreakdown,
    recentInterviews,
    recentGtoSims,
    planProgress: {
      total: tasks.length,
      completed: completedTasks,
      percent: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
      todayTasks,
    },
  };
}
