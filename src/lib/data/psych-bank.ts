import { SRTItem, TATPrompt } from "@/types/ssb";

export const TAT_PROMPTS: TATPrompt[] = [
  {
    id: "tat-1",
    title: "Evening Study Desk",
    svgScene: "study-desk",
    caption: "A young person sits at a lamp-lit desk surrounded by notebooks and a wall calendar.",
    guidance:
      "Write what led to this moment, what the character is actively doing now, and how it concludes realistically (4 minutes).",
  },
  {
    id: "tat-2",
    title: "Field Bridge & Community Effort",
    svgScene: "bridge-construction",
    caption: "Four individuals work near stacked timber beams across a shallow canal.",
    guidance:
      "Show practical planning, delegation, safety checks, and teamwork without magical shortcuts.",
  },
  {
    id: "tat-3",
    title: "Monsoon Roadway",
    svgScene: "rainy-road",
    caption: "A solitary figure in a raincoat stands near a stalled two-wheeler beside a milestone.",
    guidance:
      "Reflect calm composure, resourcefulness, and grounded problem-solving.",
  },
  {
    id: "tat-4",
    title: "Campfire Briefing",
    svgScene: "camp-fire",
    caption: "A small group sits in a circle around an evening campfire near pitched tents.",
    guidance:
      "Highlight group morale, shared responsibility, or preparation for next day's task.",
  },
  {
    id: "tat-5",
    title: "Hospital Waiting Corridor",
    svgScene: "hospital-corridor",
    caption: "Two people confer calmly outside a clinic door while checking a clipboard.",
    guidance:
      "Avoid melodrama; focus on composure, empathy, and orderly coordination.",
  },
  {
    id: "tat-6",
    title: "Blank Slide (Slide 12)",
    svgScene: "blank-card",
    caption: "The final TAT slide is completely blank. Write an authentic story drawn from your own life goals or constructive initiative.",
    guidance:
      "Choose a realistic personal aspiration, community initiative, or challenge you genuinely care about.",
  },
];

export const WAT_WORDS: string[] = [
  "COURAGE",
  "FAILURE",
  "COMMAND",
  "TEAM",
  "DELAY",
  "DISCIPLINE",
  "RISK",
  "BORDER",
  "FEAR",
  "RESPONSIBILITY",
  "HONESTY",
  "STRESS",
  "LOYALTY",
  "INITIATIVE",
  "CONFLICT",
  "SACRIFICE",
  "PLANNING",
  "MISTAKE",
  "VICTORY",
  "DUTY",
  "DECISION",
  "CRITICISM",
  "ADAPT",
  "INTEGRITY",
  "COOPERATION",
  "PRESSURE",
  "CHARACTER",
  "SERVICE",
  "GOAL",
  "TRUST",
];

export const SRT_ITEMS: SRTItem[] = [
  {
    id: "srt-1",
    category: "Crisis",
    situation:
      "While travelling by train for your SSB interview, you notice smoke coming from the overhead luggage rack in your coach. Passengers begin panicking.",
    idealApproach:
      "Pull the emergency chain only if fire escalates, alert the coach attendant/TTE, use the coach fire extinguisher or clear inflammable bags safely, calm passengers, and inform railway helpline 139.",
  },
  {
    id: "srt-2",
    category: "Leadership",
    situation:
      "You are the captain of your college trekking group. Midway up the ridge, two members complain of severe dehydration and fog starts rolling in.",
    idealApproach:
      "Halt the group at a safe flat spot, hydrate and rest the affected members with ORS/water, assign a buddy pair to stay with them, check map/compass to descend to the nearest checkpoint before visibility drops.",
  },
  {
    id: "srt-3",
    category: "Integrity",
    situation:
      "Before a crucial semester project submission, your closest teammate proposes copying code from an uncredited online repo because your demo failed.",
    idealApproach:
      "Refuse plagiarism clearly, diagnose the root bug together, implement a working core scope honestly, and present verified functionality with transparent limitations if needed.",
  },
  {
    id: "srt-4",
    category: "Time Pressure",
    situation:
      "You are organizing your college annual cultural fest and the chief guest's sound system fails 15 minutes before the opening address.",
    idealApproach:
      "Switch immediately to the backup PA/portable mic, ask the technician to isolate the faulty mixer channel, adjust stage sequence slightly if needed, and keep the event running smoothly.",
  },
  {
    id: "srt-5",
    category: "Social",
    situation:
      "Two members of your NCC unit stop speaking to each other over a drill selection dispute, hurting squad morale before camp.",
    idealApproach:
      "Speak with both individually to hear facts, clarify objective selection criteria together with the senior cadet/ANO, and assign a joint task to rebuild trust.",
  },
  {
    id: "srt-6",
    category: "Crisis",
    situation:
      "Late at night, you witness a motorcyclist skid on wet gravel and sustain a leg injury on a quiet stretch of road.",
    idealApproach:
      "Ensure road safety with hazard lights/reflectors, check consciousness without moving suspected spine injuries unnecessarily, call 108/112 ambulance, apply clean pressure if bleeding, and inform family.",
  },
  {
    id: "srt-7",
    category: "Leadership",
    situation:
      "During a college flood-relief drive, donated food packets run short while 40 more families arrive at the centre.",
    idealApproach:
      "Prioritize infants, elderly, and sick first, stretch existing dry rations fairly, coordinate immediately with neighbouring NGO/district control room for replenishment, and communicate transparently.",
  },
  {
    id: "srt-8",
    category: "Integrity",
    situation:
      "You accidentally dent a colleague's parked bicycle while reversing your scooter in an empty lot with no CCTV around.",
    idealApproach:
      "Leave your contact note or wait to inform the colleague directly, apologize sincerely, and cover the repair cost.",
  },
];

export const SDT_PROMPTS = [
  {
    id: "sdt-parents",
    title: "Parents' Opinion",
    prompt: "What do your parents think about you? Include both strengths they appreciate and habits they want you to improve.",
    wordTarget: "60–90 words",
  },
  {
    id: "sdt-teachers",
    title: "Teachers' / Mentors' / Employers' Opinion",
    prompt: "How do your teachers, professors, or supervisors describe your work ethic, curiosity, and conduct?",
    wordTarget: "60–90 words",
  },
  {
    id: "sdt-friends",
    title: "Friends' / Peers' Opinion",
    prompt: "What do your close friends value about you, and what friendly criticism do they give you?",
    wordTarget: "60–90 words",
  },
  {
    id: "sdt-self",
    title: "Your Own Opinion of Yourself",
    prompt: "Describe your genuine strengths, real weaknesses you are actively working on, and key values.",
    wordTarget: "80–110 words",
  },
  {
    id: "sdt-aim",
    title: "Personal Aim & Future Vision",
    prompt: "What kind of officer and human being do you aim to become over the next 5 years?",
    wordTarget: "60–80 words",
  },
];
