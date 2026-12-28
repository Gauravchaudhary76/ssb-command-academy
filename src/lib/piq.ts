import { safeParseJson } from "./auth";
import { EducationEntry, PIQProfile } from "@/types/ssb";

export function mapPIQRow(row: Record<string, unknown> | undefined, userId: string): PIQProfile {
  if (!row) {
    return {
      userId,
      fullName: "",
      dob: "",
      stateDistrict: "",
      fatherOccupation: "",
      motherOccupation: "",
      siblings: "",
      education: [],
      hobbies: "",
      sports: "",
      extracurricular: "",
      achievements: "",
      nccExperience: "",
      leadershipRoles: "",
      whyArmedForces: "",
      strengths: "",
      weaknesses: "",
      dailyRoutine: "",
      updatedAt: new Date().toISOString(),
    };
  }
  return {
    userId: String(row.user_id),
    fullName: String(row.full_name || ""),
    dob: String(row.dob || ""),
    stateDistrict: String(row.state_district || ""),
    fatherOccupation: String(row.father_occupation || ""),
    motherOccupation: String(row.mother_occupation || ""),
    siblings: String(row.siblings || ""),
    education: safeParseJson<EducationEntry[]>(row.education_json as string, []),
    hobbies: String(row.hobbies || ""),
    sports: String(row.sports || ""),
    extracurricular: String(row.extracurricular || ""),
    achievements: String(row.achievements || ""),
    nccExperience: String(row.ncc_experience || ""),
    leadershipRoles: String(row.leadership_roles || ""),
    whyArmedForces: String(row.why_armed_forces || ""),
    strengths: String(row.strengths || ""),
    weaknesses: String(row.weaknesses || ""),
    dailyRoutine: String(row.daily_routine || ""),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}
