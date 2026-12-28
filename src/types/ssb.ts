export type EntryType = "NDA" | "CDS" | "AFCAT" | "NCC Special Entry" | "TGC / TES / Other";
export type PrepLevel = "Beginner" | "Intermediate" | "Advanced";
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";
export type AIProviderType = "local" | "gemini" | "openai" | "anthropic";

export interface GDMessage {
  id: string;
  speaker: string;
  chestNo: string;
  stance: string;
  role: "candidate" | "ai_peer";
  text: string;
  timestamp: string;
}

export interface SpeechAnalysisMetrics {
  wordCount: number;
  wpm: number;
  fillerCount: number;
  fillerWordsFound: string[];
  clarityScore: number;
  grammarNotes: string[];
  vocabularyScore: number;
  vocabularyHighlights: string[];
  pauseConsistency: string;
  overallScore: number;
  suggestions: string[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  entryType: EntryType;
  prepLevel: PrepLevel;
  targetBoard: string;
  dailyHours: number;
  availableDays: number;
  weakAreas: string[];
  streakCount: number;
  lastActiveDate: string | null;
  privacyShareAnalytics: boolean;
  createdAt: string;
}

export interface EducationEntry {
  level: string;
  institution: string;
  boardOrUniversity: string;
  year: string;
  percentage: string;
}

export interface PIQProfile {
  userId: string;
  fullName: string;
  dob: string;
  stateDistrict: string;
  fatherOccupation: string;
  motherOccupation: string;
  siblings: string;
  education: EducationEntry[];
  hobbies: string;
  sports: string;
  extracurricular: string;
  achievements: string;
  nccExperience: string;
  leadershipRoles: string;
  whyArmedForces: string;
  strengths: string;
  weaknesses: string;
  dailyRoutine: string;
  updatedAt: string;
}

export interface OIRQuestion {
  id: string;
  category:
    | "Verbal Reasoning"
    | "Non-Verbal Reasoning"
    | "Logical Reasoning"
    | "Numerical Ability"
    | "Pattern Recognition";
  difficulty: DifficultyLevel;
  prompt: string;
  visualType?: "sequence-shapes" | "matrix-grid" | "rotation" | "mirror";
  visualData?: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PPDTPrompt {
  id: string;
  title: string;
  svgScene:
    | "flood-rescue"
    | "mountain-trek"
    | "village-clinic"
    | "workshop-repair"
    | "sports-sprint"
    | "station-crowd";
  ambiguousCue: string;
  observationGuidance: string;
  sampleThemes: string[];
}

export interface TATPrompt {
  id: string;
  title: string;
  svgScene:
    | "study-desk"
    | "bridge-construction"
    | "rainy-road"
    | "camp-fire"
    | "hospital-corridor"
    | "blank-card";
  caption: string;
  guidance: string;
}

export interface SRTItem {
  id: string;
  situation: string;
  category: "Leadership" | "Crisis" | "Integrity" | "Social" | "Time Pressure";
  idealApproach: string;
}

export interface GTOTaskGuide {
  id: string;
  name: string;
  shortCode: string;
  phase: "Group Discussions" | "Outdoor Group Tasks" | "Individual & Command";
  duration: string;
  summary: string;
  rules: string[];
  objectives: string[];
  demonstration: {
    scenario: string;
    modelAction: string;
  };
  strategies: string[];
  commonMistakes: string[];
  evaluationCriteria: string[];
  practicePrompts: string[];
}

export interface InterviewTurn {
  id: string;
  role: "io" | "candidate";
  text: string;
  timestamp: string;
  topic?: string;
  followUpReason?: string;
}

export interface InterviewEvaluation {
  communicationSkills: number;
  clarityOfAnswers: number;
  confidenceInDelivery: number;
  logicalThinking: number;
  selfAwareness: number;
  answerRelevance: number;
  specificExamples: number;
  consistencyAcrossAnswers: number;
  overallReadinessNote: string;
  strengths: string[];
  areasForImprovement: string[];
  personalizedRecommendations: string[];
  recommendedPracticeQuestions?: string[];
  contradictionFlags: string[];
  disclaimer: string;
}

export interface StudyPlanTask {
  id: string;
  day: number;
  title: string;
  module: string;
  durationMin: number;
  priority: "Core" | "Focus Area" | "Revision";
  completed: boolean;
  href: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  durationDays: 7 | 15 | 30;
  entryType: EntryType;
  prepLevel: PrepLevel;
  dailyHours: number;
  weakAreas: string[];
  tasks: StudyPlanTask[];
  createdAt: string;
  updatedAt: string;
}
