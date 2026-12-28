import { EntryType, PrepLevel, StudyPlanTask } from "@/types/ssb";

interface PlanInput {
  durationDays: 7 | 15 | 30;
  entryType: EntryType;
  prepLevel: PrepLevel;
  dailyHours: number;
  weakAreas: string[];
}

const MODULE_LIBRARY: Array<{
  area: string;
  title: string;
  module: string;
  baseMin: number;
  href: string;
}> = [
  {
    area: "OIR",
    title: "Timed OIR Drill (Verbal, Non-Verbal & Pattern)",
    module: "Day 1 Screening",
    baseMin: 30,
    href: "/academy/day-1",
  },
  {
    area: "PPDT",
    title: "PPDT 30s Observation + Story + Voice Narration",
    module: "Day 1 Screening",
    baseMin: 35,
    href: "/academy/day-1",
  },
  {
    area: "Psych Tests",
    title: "TAT Story Set (Realistic Action & Outcome)",
    module: "Psych Battery",
    baseMin: 35,
    href: "/academy/psych",
  },
  {
    area: "WAT Speed",
    title: "WAT 15-Second Rapid Association Round",
    module: "Psych Battery",
    baseMin: 25,
    href: "/academy/psych",
  },
  {
    area: "SRT",
    title: "SRT Practical Decision-Making Sprint",
    module: "Psych Battery",
    baseMin: 30,
    href: "/academy/psych",
  },
  {
    area: "SDT",
    title: "Self-Description Consistency & Awareness Audit",
    module: "Psych Battery",
    baseMin: 25,
    href: "/academy/psych",
  },
  {
    area: "GTO Tasks",
    title: "GPE Time-Distance Planning & AI GD Simulation",
    module: "GTO Academy",
    baseMin: 40,
    href: "/academy/gto",
  },
  {
    area: "Lecturette",
    title: "3-Min Prep + 3-Min Recorded Lecturette Drill",
    module: "GTO Academy",
    baseMin: 25,
    href: "/academy/gto",
  },
  {
    area: "Personal Interview",
    title: "PIQ Audit & Adaptive AI IO Mock Interview",
    module: "AI Interview",
    baseMin: 45,
    href: "/interview",
  },
  {
    area: "Communication",
    title: "Public Speaking & Filler-Free Delivery Lab",
    module: "Personality Lab",
    baseMin: 25,
    href: "/personality",
  },
  {
    area: "Defence GK",
    title: "Commands, Platforms & Current Defence Quiz",
    module: "Knowledge Centre",
    baseMin: 25,
    href: "/knowledge",
  },
];

export function generateStudyPlanTasks(input: PlanInput): StudyPlanTask[] {
  const tasks: StudyPlanTask[] = [];
  const minutesBudget = Math.max(45, Math.round(input.dailyHours * 60));
  const weakSet = new Set(input.weakAreas.map((w) => w.toLowerCase()));

  // Prioritize weak areas by ordering them first and giving higher frequency
  const sortedModules = [...MODULE_LIBRARY].sort((a, b) => {
    const aWeak = Array.from(weakSet).some(
      (w) => a.area.toLowerCase().includes(w) || w.includes(a.area.toLowerCase()) || a.module.toLowerCase().includes(w)
    );
    const bWeak = Array.from(weakSet).some(
      (w) => b.area.toLowerCase().includes(w) || w.includes(b.area.toLowerCase()) || b.module.toLowerCase().includes(w)
    );
    if (aWeak && !bWeak) return -1;
    if (!aWeak && bWeak) return 1;
    return 0;
  });

  let cursor = 0;
  for (let day = 1; day <= input.durationDays; day++) {
    let dayMinutes = 0;
    let countForDay = 0;

    while (dayMinutes < minutesBudget && countForDay < 3) {
      const item = sortedModules[cursor % sortedModules.length];
      cursor++;

      const isWeak = Array.from(weakSet).some(
        (w) =>
          item.area.toLowerCase().includes(w) ||
          w.includes(item.area.toLowerCase()) ||
          item.module.toLowerCase().includes(w)
      );

      const levelScale =
        input.prepLevel === "Beginner" ? 1.15 : input.prepLevel === "Advanced" ? 0.9 : 1.0;
      const durationMin = Math.min(
        60,
        Math.max(20, Math.round(item.baseMin * levelScale))
      );

      const priority: StudyPlanTask["priority"] =
        day >= input.durationDays - 2
          ? "Revision"
          : isWeak
          ? "Focus Area"
          : "Core";

      tasks.push({
        id: `task-d${day}-${countForDay + 1}`,
        day,
        title:
          day === input.durationDays
            ? `Final ${input.entryType} Readiness Check: ${item.title}`
            : item.title,
        module: item.module,
        durationMin,
        priority,
        completed: false,
        href: item.href,
      });

      dayMinutes += durationMin;
      countForDay++;
    }
  }

  return tasks;
}

export function rebalanceStudyPlanTasks(
  tasks: StudyPlanTask[],
  weakAreas: string[]
): StudyPlanTask[] {
  const completedCount = tasks.filter((t) => t.completed).length;
  const incomplete = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  // If candidate completed >= 70% of core tasks smoothly, elevate remaining weak-area tasks as Focus Area
  const weakSet = new Set(weakAreas.map((w) => w.toLowerCase()));
  const adjustedIncomplete = incomplete.map((t, index) => {
    const matchesWeak = Array.from(weakSet).some(
      (w) => t.title.toLowerCase().includes(w) || t.module.toLowerCase().includes(w)
    );
    if (completedCount >= 3 && index < 2 && matchesWeak) {
      return { ...t, priority: "Focus Area" as const };
    }
    return t;
  });

  return [...completed, ...adjustedIncomplete].sort((a, b) => a.day - b.day);
}
