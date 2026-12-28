import { PPDTPrompt } from "@/types/ssb";

export const PPDT_PROMPTS: PPDTPrompt[] = [
  {
    id: "ppdt-1",
    title: "Rising Water Near Wooden Footbridge",
    svgScene: "flood-rescue",
    ambiguousCue:
      "Three hazy silhouettes stand on an embankment beside a flooded stream and a damaged wooden footbridge.",
    observationGuidance:
      "30 seconds observation: Note exact number of characters, approximate ages, gender, and mood (positive/neutral/negative), then frame a realistic action-oriented story.",
    sampleThemes: [
      "Coordinating local panchayat and youth volunteers to build a safe ropeway/diversion",
      "Organizing emergency evacuation and water-level alert before monsoon surge",
    ],
  },
  {
    id: "ppdt-2",
    title: "High-Altitude Trail Checkpoint",
    svgScene: "mountain-trek",
    ambiguousCue:
      "Two hikers examine a weathered signboard while a third figure crouches near a backpack on a misty ridge.",
    observationGuidance:
      "Focus on what led to the moment (route planning / minor sprain / weather shift), how the hero takes practical initiative, and the concrete outcome.",
    sampleThemes: [
      "Administering first aid for altitude fatigue and safely guiding the group to base camp",
      "Re-routing a college trek team safely ahead of deteriorating visibility",
    ],
  },
  {
    id: "ppdt-3",
    title: "Rural Health & Outreach Camp",
    svgScene: "village-clinic",
    ambiguousCue:
      "A young person stands beside a table with crates while elders and a child gather under a courtyard tree.",
    observationGuidance:
      "Avoid exaggerated heroics. Build a grounded civic-action or medical camp narrative with clear coordination steps.",
    sampleThemes: [
      "Organizing a weekend vaccination and clean-water awareness drive with district health workers",
      "Setting up an adult digital literacy and scholarship registration desk",
    ],
  },
  {
    id: "ppdt-4",
    title: "Late Evening Mechanical Bay",
    svgScene: "workshop-repair",
    ambiguousCue:
      "Two figures lean over an open engine bay under a single hanging lamp inside a roadside garage.",
    observationGuidance:
      "Identify realistic roles (engineer/driver/student), pinpoint the technical hurdle, and describe methodical troubleshooting.",
    sampleThemes: [
      "Repairing a rural ambulance alternator in time for a hospital transfer",
      "Completing a college solar-kart prototype check before inter-university trials",
    ],
  },
  {
    id: "ppdt-5",
    title: "Trackside Finish & Coaching Huddle",
    svgScene: "sports-sprint",
    ambiguousCue:
      "An athlete sits near a running lane as another extends a hand while a third figure holds a stopwatch.",
    observationGuidance:
      "Focus on resilience, sports medicine, or team preparation rather than melodrama.",
    sampleThemes: [
      "Recovering from a qualifying heat setback through structured pacing and sprint drills",
      "Supporting an injured teammate while organizing inter-college athletics trials",
    ],
  },
  {
    id: "ppdt-6",
    title: "Crowded Junction Platform",
    svgScene: "station-crowd",
    ambiguousCue:
      "Several passengers carry bags near an overhead footbridge sign while one person looks toward the inquiry counter.",
    observationGuidance:
      "Use everyday problem-solving: lost baggage, elder assistance, or transit coordination.",
    sampleThemes: [
      "Helping an elderly traveller locate a rescheduled train and coordinating with RPF helpdesk",
      "Managing a college NCC contingent's boarding logistics during platform changes",
    ],
  },
];
