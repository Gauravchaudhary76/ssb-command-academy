export const SSB_FIVE_DAY_OVERVIEW = [
  {
    day: "Day 0 / Reporting",
    title: "Arrival, Document Verification & Chest Number Allotment",
    note: "Candidates report at the railway station MCO or Selection Centre gate, undergo document verification, and receive their chest numbers.",
    keyActivities: [
      "Document verification (call letter, original marksheets, ID, NCC/caste/noc certificates if applicable).",
      "Filling initial arrival forms and allotment of accommodation & chest number.",
      "Briefing by Duty Officer on code of conduct and board schedule.",
    ],
  },
  {
    day: "Day 1 (Stage I)",
    title: "Screening Test: OIR + PPDT",
    note: "Elimination round. Only screened-in candidates stay for Stage II (Days 2–5).",
    keyActivities: [
      "OIR Test I & II (Verbal & Non-Verbal reasoning booklets, ~15–20 mins each).",
      "PPDT: 30s hazy picture viewing, 4 min story writing + character box.",
      "PPDT Part 2: Individual ~1-minute story narration followed by group discussion to reach a common story.",
      "PIQ form filling (usually right after screening results are announced).",
    ],
  },
  {
    day: "Days 2–4 (Stage II)",
    title: "Psychological Tests, GTO Series & Personal Interview",
    note: "Important: The exact sequence of GTO Day 1/Day 2 and Personal Interview varies by selection board and batch.",
    keyActivities: [
      "Psychological Battery (usually Day 2 morning): TAT (11 pictures + 1 blank), WAT (60 words × 15s), SRT (60 situations in 30 mins), SDT (15 mins).",
      "GTO Series (spread over 2 days): GD, GPE, PGT, HGT, GOR (Snake Race), Lecturette, IO, Command Task, FGT.",
      "Personal Interview (scheduled on Day 2, 3, or 4 per batch): 35–60 min 1-on-1 conversation with the Interviewing Officer anchored on your PIQ.",
    ],
  },
  {
    day: "Day 5 (Stage II Finale)",
    title: "Board Conference & Results Declaration",
    note: "Final consensus sitting of the President, Deputy President, Psychologists, GTOs, and Interviewing Officers.",
    keyActivities: [
      "Brief 1–5 minute formal interaction before the full officer board in uniform/formals.",
      "Borderline cases may receive slightly deeper probing or quick situational checks.",
      "Announcement of recommended chest numbers; non-recommended candidates depart after dispersal.",
    ],
  },
];

export const CONFERENCE_GUIDE = {
  purpose:
    "The Day 5 Board Conference is NOT a second interview—it is a calibration meeting where the Assessor Board (President, IO, Psychologist, and GTO) reviews your overall profile across all three techniques (Manasa, Vacha, Karmana). Candidates enter briefly so the board can observe their bearing, confirm borderline doubts, and check overall disposition.",
  commonQuestions: [
    "How was your stay and food at the selection centre?",
    "Tell us about two things you learned from your batchmates over the last 4 days.",
    "How do you rate your own performance across the Psych, GTO, and Interview tasks?",
    "If you had to improve one aspect of your performance here, what would it be?",
    "Did you visit any landmark in this city? / What did you observe on campus?",
    "Borderline situational check: e.g., 'What would you do if a teammate refused your order in Command Task?'",
  ],
  communicationTips: [
    "Walk in briskly, stand beside the chair until asked to sit, greet the President ('Good morning, Sir/Ma'am') and nod respectfully to the panel.",
    "Keep answers crisp, natural, and honest—never complain negatively about facilities or peers, yet give balanced feedback if specifically asked.",
    "Sit upright with hands resting calmly on thighs; speak clearly to the officer who asked the question.",
  ],
  afterConference: {
    recommended: [
      "Immediate documentation briefing by the board staff and allotment of medical chest numbers.",
      "Stay back 4–6 days for the Special Medical Board (SMB) at the designated Military / Command Hospital.",
      "Wait for the All-India Merit List published by UPSC / Recruiting Directorate based on written + SSB marks (or SSB marks for direct entries).",
    ],
    nonRecommended: [
      "Immediate dispersal and TA disbursement (if eligible for first attempt).",
      "Self-reflect objectively within 48 hours: check where Manasa (Psych), Vacha (Interview), or Karmana (GTO) lacked congruence.",
      "Remember that many serving officers were recommended on later attempts after building real-world responsibility and clarity.",
    ],
  },
  postSsbStages: [
    {
      stage: "Stage A: Medical Examination (SMB / AMB / RMB)",
      details:
        "Conducted over ~5 days by specialist medical officers (Eye, ENT, Dental, Ortho, Surgery, Medicine, X-ray, Ultrasound, ECG, Pathology). Temporary Rejection (TR) allows an Appeal Medical Board (AMB) within 42 days.",
    },
    {
      stage: "Stage B: Final All-India Merit List",
      details:
        "Being recommended and declared medically fit does not automatically guarantee joining instructions—vacancies are filled in order of merit (Written Exam + SSB Score for NDA/CDS/AFCAT, or SSB Score for direct entries like NCC/TGC/UES).",
    },
    {
      stage: "Stage C: Joining Instructions & Academy Induction",
      details:
        "Merit-listed candidates receive Joining Instructions (JI) for NDA Khadakwasla, IMA Dehradun, OTA Chennai/Gaya, INA Ezhimala, or AFA Dundigal.",
    },
  ],
};

export const PERSONALITY_EXERCISES = [
  {
    id: "pers-public-speaking",
    skillArea: "Public Speaking",
    title: "90-Second Extempore Drill (No Fillers)",
    prompt:
      "Speak for 90 seconds on 'Why Discipline Enables Freedom in High-Stakes Teams'. Structure into Opening Hook → 1 Real Example → Takeaway.",
    targetDurationSec: 90,
  },
  {
    id: "pers-english-comm",
    skillArea: "English Communication",
    title: "Active-Voice Precision Rewrite & Delivery",
    prompt:
      "Deliver 4 crisp sentences explaining your biggest college/school project using active verbs ('I led', 'We resolved', 'I coordinated') instead of passive phrasing.",
    targetDurationSec: 60,
  },
  {
    id: "pers-gd",
    skillArea: "Group Discussion Skills",
    title: "Constructive Disagreement Entry",
    prompt:
      "Write or speak a 30-second GD intervention where you politely disagree with a teammate who claims 'technological superiority alone wins wars' and introduce human training & logistics.",
    targetDurationSec: 35,
  },
  {
    id: "pers-leadership",
    skillArea: "Leadership Development",
    title: "Leading Reluctant Peers",
    prompt:
      "Describe how you would motivate two disengaged volunteers in a social initiative without using authority or threats.",
    targetDurationSec: 75,
  },
  {
    id: "pers-decision",
    skillArea: "Decision-Making",
    title: "80% Information Rule",
    prompt:
      "You have 60 seconds to choose between delaying a community blood donation camp by 2 weeks for better publicity or proceeding tomorrow with 65% confirmed donors. Justify your decision.",
    targetDurationSec: 60,
  },
  {
    id: "pers-storytelling",
    skillArea: "Storytelling",
    title: "Hero-Action-Outcome Micro-Story",
    prompt:
      "Craft a 100-word realistic story around a sudden power outage during an evening exam preparation workshop.",
    targetDurationSec: 90,
  },
  {
    id: "pers-listening",
    skillArea: "Listening Skills",
    title: "Steel-Man Summary Drill",
    prompt:
      "Read this peer stance: 'Mandatory military service builds national discipline.' Summarize their strongest argument fairly in 2 sentences before offering a balanced counter-view.",
    targetDurationSec: 45,
  },
  {
    id: "pers-confidence",
    skillArea: "Confidence & Presentation",
    title: "Self-Introduction Without Boasting",
    prompt:
      "Introduce your hometown, academic journey, and two defining habits in 60 seconds with steady pace and grounded honesty.",
    targetDurationSec: 60,
  },
];
