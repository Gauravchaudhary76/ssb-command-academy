import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { generatePIQQuestions } from "@/lib/ai/engine";
import { mapPIQRow } from "@/lib/piq";

export const runtime = "nodejs";

const piqSchema = z.object({
  fullName: z.string().min(1),
  dob: z.string().default(""),
  stateDistrict: z.string().default(""),
  fatherOccupation: z.string().default(""),
  motherOccupation: z.string().default(""),
  siblings: z.string().default(""),
  education: z
    .array(
      z.object({
        level: z.string(),
        institution: z.string(),
        boardOrUniversity: z.string(),
        year: z.string(),
        percentage: z.string(),
      })
    )
    .default([]),
  hobbies: z.string().default(""),
  sports: z.string().default(""),
  extracurricular: z.string().default(""),
  achievements: z.string().default(""),
  nccExperience: z.string().default(""),
  leadershipRoles: z.string().default(""),
  whyArmedForces: z.string().default(""),
  strengths: z.string().default(""),
  weaknesses: z.string().default(""),
  dailyRoutine: z.string().default(""),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const row = db
    .prepare("SELECT * FROM piq_profiles WHERE user_id = ?")
    .get(user.id) as Record<string, unknown> | undefined;

  const piq = mapPIQRow(row, user.id);
  const questions = await generatePIQQuestions(user.id, piq);
  return NextResponse.json({ piq, questions });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = piqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid PIQ data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    INSERT INTO piq_profiles (
      user_id, full_name, dob, state_district, father_occupation, mother_occupation,
      siblings, education_json, hobbies, sports, extracurricular, achievements,
      ncc_experience, leadership_roles, why_armed_forces, strengths, weaknesses,
      daily_routine, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      full_name=excluded.full_name,
      dob=excluded.dob,
      state_district=excluded.state_district,
      father_occupation=excluded.father_occupation,
      mother_occupation=excluded.mother_occupation,
      siblings=excluded.siblings,
      education_json=excluded.education_json,
      hobbies=excluded.hobbies,
      sports=excluded.sports,
      extracurricular=excluded.extracurricular,
      achievements=excluded.achievements,
      ncc_experience=excluded.ncc_experience,
      leadership_roles=excluded.leadership_roles,
      why_armed_forces=excluded.why_armed_forces,
      strengths=excluded.strengths,
      weaknesses=excluded.weaknesses,
      daily_routine=excluded.daily_routine,
      updated_at=excluded.updated_at
  `).run(
    user.id,
    d.fullName,
    d.dob,
    d.stateDistrict,
    d.fatherOccupation,
    d.motherOccupation,
    d.siblings,
    JSON.stringify(d.education),
    d.hobbies,
    d.sports,
    d.extracurricular,
    d.achievements,
    d.nccExperience,
    d.leadershipRoles,
    d.whyArmedForces,
    d.strengths,
    d.weaknesses,
    d.dailyRoutine,
    now
  );

  const row = db
    .prepare("SELECT * FROM piq_profiles WHERE user_id = ?")
    .get(user.id) as Record<string, unknown>;
  const piq = mapPIQRow(row, user.id);
  const questions = await generatePIQQuestions(user.id, piq);

  return NextResponse.json({ piq, questions });
}
