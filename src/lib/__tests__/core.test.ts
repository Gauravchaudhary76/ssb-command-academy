import { describe, expect, it } from "vitest";
import { encryptSecret, decryptSecret, maskApiKey } from "@/lib/crypto";
import { generateStudyPlanTasks, rebalanceStudyPlanTasks } from "@/lib/study-plan";
import { evaluateInterviewSession, generateNextInterviewTurn } from "@/lib/ai/engine";
import { computeLocalSpeechMetrics } from "@/lib/ai/comm-coach";
import { evaluateGDPerformance, generateGDGroupResponses } from "@/lib/ai/gto-engine";
import { generateProceduralOIRSet, parseRssItems } from "@/lib/live-sync";
import { getDb } from "@/lib/db";
import { PIQProfile } from "@/types/ssb";

const samplePIQ: PIQProfile = {
  userId: "demo-cadet-001",
  fullName: "Arjun Deshmukh",
  dob: "2003-08-14",
  stateDistrict: "Pune, Maharashtra",
  fatherOccupation: "Engineer",
  motherOccupation: "Teacher",
  siblings: "1 sister",
  education: [
    {
      level: "B.Tech",
      institution: "COEP Pune",
      boardOrUniversity: "SPPU",
      year: "2025",
      percentage: "8.2 CGPA",
    },
  ],
  hobbies: "Trekking, Reading",
  sports: "Cross-country",
  extracurricular: "Robotics Club",
  achievements: "NCC C Certificate",
  nccExperience: "SUO 3 Mah Bn",
  leadershipRoles: "Team Captain",
  whyArmedForces: "Operational leadership and service",
  strengths: "Calm planning",
  weaknesses: "Over-checking minor details",
  dailyRoutine: "05:30 run, study, sports",
  updatedAt: new Date().toISOString(),
};

describe("Core SSB Platform Logic", () => {
  it("encrypts, decrypts, and masks API keys safely", () => {
    const raw = "AIzaSyTestKey1234567890";
    const encrypted = encryptSecret(raw);
    expect(encrypted).not.toContain(raw);
    expect(decryptSecret(encrypted)).toBe(raw);
    expect(maskApiKey(raw)).toBe("••••••7890");
  });

  it("generates and rebalances 7/15/30 day personalized study plans", () => {
    const tasks = generateStudyPlanTasks({
      durationDays: 7,
      entryType: "NDA",
      prepLevel: "Beginner",
      dailyHours: 2.5,
      weakAreas: ["GTO Tasks", "Personal Interview"],
    });
    expect(tasks.length).toBeGreaterThanOrEqual(7);
    expect(tasks.some((t) => t.priority === "Focus Area")).toBe(true);

    const updated = tasks.map((t, idx) => (idx < 4 ? { ...t, completed: true } : t));
    const rebalanced = rebalanceStudyPlanTasks(updated, ["GTO Tasks"]);
    expect(rebalanced.filter((t) => t.completed)).toHaveLength(4);
  });

  it("initializes SQLite database with seeded Demo Cadet", () => {
    const db = getDb();
    const demo = db
      .prepare("SELECT email, entry_type FROM users WHERE id = 'demo-cadet-001'")
      .get() as { email: string; entry_type: string } | undefined;
    expect(demo?.email).toBe("cadet@ssbacademy.in");
    expect(["NDA", "CDS", "AFCAT", "NCC Special Entry", "TGC / TES / Other"]).toContain(
      demo?.entry_type
    );
  });

  it("generates adaptive IO follow-up referencing candidate's prior phrasing", async () => {
    const turn = await generateNextInterviewTurn({
      userId: "demo-cadet-001",
      piq: samplePIQ,
      entryType: "CDS",
      elapsedSec: 120,
      transcript: [
        {
          id: "1",
          role: "io",
          text: "Tell me about your leadership.",
          timestamp: new Date().toISOString(),
        },
        {
          id: "2",
          role: "candidate",
          text: "I led my college robotics squad.",
          timestamp: new Date().toISOString(),
        },
      ],
    });
    expect(turn.question.length).toBeGreaterThan(20);
    expect(turn.question.toLowerCase()).toContain("robotics");
  });

  it("evaluates interview transcript with preparation-guidance disclaimer", async () => {
    const evalRes = await evaluateInterviewSession({
      userId: "demo-cadet-001",
      piq: samplePIQ,
      entryType: "CDS",
      durationSec: 400,
      transcript: [
        {
          id: "1",
          role: "io",
          text: "Tell me about a challenge you solved.",
          timestamp: new Date().toISOString(),
        },
        {
          id: "2",
          role: "candidate",
          text: "First, during our 2024 NCC camp in Pune, two cadets had a conflict before drill. I listened to both separately, reassigned tent duties fairly, and resolved the friction.",
          timestamp: new Date().toISOString(),
        },
      ],
    });
    expect(evalRes.communicationSkills).toBeGreaterThanOrEqual(48);
    expect(evalRes.disclaimer.toLowerCase()).toContain("not an official ssb assessment");
  });

  it("computes speech speed, filler words, and vocabulary metrics accurately", () => {
    const metrics = computeLocalSpeechMetrics(
      "Um I actually coordinated our team and prioritized safety first, basically ensuring transparent execution.",
      30
    );
    expect(metrics.wordCount).toBeGreaterThan(10);
    expect(metrics.wpm).toBeGreaterThan(20);
    expect(metrics.fillerCount).toBeGreaterThanOrEqual(3);
    expect(metrics.fillerWordsFound).toContain("um");
    expect(metrics.vocabularyHighlights).toContain("coordinated");
  });

  it("generates dynamic Virtual GD peer responses and evaluates group discussion", async () => {
    const replies = await generateGDGroupResponses({
      userId: "demo-cadet-001",
      topicTitle: "Theatre Commands",
      transcript: [],
      candidatePoint: "Joint logistics and phased command integration reduce duplication.",
    });
    expect(replies.length).toBeGreaterThanOrEqual(2);

    const evalGd = await evaluateGDPerformance({
      userId: "demo-cadet-001",
      topicTitle: "Theatre Commands",
      transcript: [
        {
          id: "1",
          speaker: "You",
          chestNo: "Chest 01",
          stance: "Candidate",
          role: "candidate",
          text: "Adding to Chest 07's budget point, phased pilot rollouts balance readiness and cost.",
          timestamp: new Date().toISOString(),
        },
        ...replies,
      ],
    });
    expect(evalGd.score).toBeGreaterThanOrEqual(55);
  });

  it("parses defence RSS items and generates fresh OIR reasoning questions", () => {
    const sampleXml = `<rss><channel><item><title>Indian Navy conducts joint maritime exercise in Arabian Sea - PIB</title><link>https://pib.gov.in/test-123</link><pubDate>Mon, 28 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>`;
    const parsed = parseRssItems(sampleXml, "PIB");
    expect(parsed).toHaveLength(1);
    expect(parsed[0].category).toBe("Indian Navy");
    expect(parsed[0].publishedDate).toBe("2026-12-28");

    const freshOir = generateProceduralOIRSet("Intermediate");
    expect(freshOir).toHaveLength(4);
    expect(freshOir.every((q) => q.options.length === 4 && q.explanation.length > 10)).toBe(true);
  });
});
