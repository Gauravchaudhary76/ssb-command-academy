import { describe, expect, it } from "vitest";
import { encryptSecret, decryptSecret, maskApiKey } from "@/lib/crypto";
import { generateStudyPlanTasks, rebalanceStudyPlanTasks } from "@/lib/study-plan";
import { evaluateInterviewSession, generateNextInterviewTurn } from "@/lib/ai/engine";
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
    expect(demo?.entry_type).toBe("CDS");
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
});
