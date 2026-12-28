export interface StageWalkthrough {
  id: string;
  stepNumber: string;
  dayBadge: string;
  title: string;
  plainSummary: string;
  whoAssesses: string;
  eliminationStage: boolean;
  stepByStepFlow: Array<{ step: string; timing: string; detail: string }>;
  whatAssessorsLookFor: string[];
  beginnerTips: string[];
  practiceHref: string;
  practiceLabel: string;
}

export const SSB_THREE_PILLARS = [
  {
    sanskrit: "MANASA (Mind / Thought)",
    assessor: "Psychologist",
    tests: "TAT, WAT, SRT, SDT",
    plainRole:
      "Reads your written stories, word reactions, and situation responses to understand your natural subconscious thinking pattern under time pressure.",
  },
  {
    sanskrit: "VACHA (Speech / Expression)",
    assessor: "Interviewing Officer (IO)",
    tests: "Personal Interview + PIQ",
    plainRole:
      "Conducts a 35–60 minute 1-on-1 conversation anchored on your life history (PIQ) to verify honesty, clarity, awareness, and maturity.",
  },
  {
    sanskrit: "KARMANA (Action / Groundwork)",
    assessor: "Group Testing Officer (GTO)",
    tests: "GD, GPE, PGT, HGT, GOR, Lecturette, IO, CT, FGT",
    plainRole:
      "Observes how you actually behave in a group—whether you listen, cooperate, solve practical obstacles, and stay calm when leading peers.",
  },
];

export const SSB_OLQ_FACTORS = [
  {
    factor: "Factor I: Planning & Organizing",
    qualities: [
      "Effective Intelligence (practical problem solving)",
      "Reasoning Ability (logical cause-and-effect thinking)",
      "Organizing Ability (using people & time efficiently)",
      "Power of Expression (clear, concise communication)",
    ],
  },
  {
    factor: "Factor II: Social Adjustment",
    qualities: [
      "Social Adaptability (adjusting naturally with diverse peers)",
      "Cooperation (team-first attitude over ego)",
      "Sense of Responsibility (owning duties without excuses)",
    ],
  },
  {
    factor: "Factor III: Social Effectiveness",
    qualities: [
      "Initiative (stepping forward when action is needed)",
      "Self-Confidence (calm faith in your effort)",
      "Speed of Decision (timely practical choices)",
      "Ability to Influence the Group (persuading without shouting)",
      "Liveliness (keeping cheerful under stress)",
    ],
  },
  {
    factor: "Factor IV: Dynamic",
    qualities: [
      "Determination (persisting despite setbacks)",
      "Courage (physical and moral boldness)",
      "Stamina (mental & physical endurance across 5 days)",
    ],
  },
];

export const SSB_STAGE_WALKTHROUGHS: StageWalkthrough[] = [
  {
    id: "day0",
    stepNumber: "STAGE 0",
    dayBadge: "Day 0 · Reporting",
    title: "Arrival, Document Check & Chest Number Allotment",
    plainSummary:
      "Before any test starts, the board verifies your eligibility documents and assigns you an anonymous Chest Number used for the rest of the stay.",
    whoAssesses: "Board Documentation Staff & Duty Officer (Non-assessed administrative onboarding)",
    eliminationStage: false,
    stepByStepFlow: [
      {
        step: "1. Reception & Movement",
        timing: "Morning / Afternoon",
        detail:
          "Candidates report at the railway station Movement Control Office (MCO) or Selection Centre main gate with call-up letters.",
      },
      {
        step: "2. Document Verification",
        timing: "60–90 mins",
        detail:
          "Original 10th/12th/Graduation marksheets, photo ID, call letter, and applicable NCC/NOC certificates are checked carefully.",
      },
      {
        step: "3. Chest Number & Briefing",
        timing: "30 mins",
        detail:
          "You receive a temporary Stage-I Chest Number, bunk allotment, and a clear briefing on campus rules and next morning's reporting time.",
      },
    ],
    whatAssessorsLookFor: [
      "Punctuality, neat turnout, and keeping all original documents organized in a folder.",
      "Polite, orderly conduct with board staff and fellow candidates from hour one.",
    ],
    beginnerTips: [
      "Carry 2 extra sets of self-attested photocopies and passport photos to avoid last-minute panic.",
      "Get proper sleep on Day 0 night—Day 1 starts early (around 06:00–06:30 hrs).",
    ],
    practiceHref: "/profile",
    practiceLabel: "Prepare Your PIQ Details",
  },
  {
    id: "day1",
    stepNumber: "STAGE I",
    dayBadge: "Day 1 · Screening (Elimination)",
    title: "OIR Reasoning + PPDT (Picture Perception & Discussion)",
    plainSummary:
      "Day 1 filters large reporting batches down to the Stage-II group. Only candidates who clear Stage I stay for Days 2–5; others return home after lunch.",
    whoAssesses: "Full Board Panel (Psychologist, GTO & Interviewing Officer jointly observe PPDT)",
    eliminationStage: true,
    stepByStepFlow: [
      {
        step: "1. OIR Test I & II",
        timing: "~15–20 mins each",
        detail:
          "Two quick booklets (or digital screens) of Verbal & Non-Verbal reasoning questions testing speed and accuracy—no negative marking.",
      },
      {
        step: "2. PPDT Picture Viewing",
        timing: "30 seconds",
        detail:
          "A hazy black-and-white picture flashes on a projector. Observe number of people, their approximate age, gender, mood (+ / - / 0), and background.",
      },
      {
        step: "3. Story & Action Box Writing",
        timing: "1 min box + 4 mins story",
        detail:
          "Mark characters inside the box, write the main action line, and write a realistic short story (what led to it, what is happening, outcome).",
      },
      {
        step: "4. Narration & Group Discussion",
        timing: "~1 min/person + 10–15m GD",
        detail:
          "In sub-groups of 12–15, each candidate narrates their story in ~1 minute, followed by a group discussion to agree on one common group story.",
      },
      {
        step: "5. Screening Result & PIQ Form",
        timing: "Afternoon",
        detail:
          "Screened-in chest numbers receive new Stage-II chest numbers and fill out the Personal Information Questionnaire (PIQ) twice.",
      },
    ],
    whatAssessorsLookFor: [
      "Good OIR percentile (helps your overall Stage-I bracket significantly).",
      "Clear, audible 1-minute narration without stammering or looking only at the assessor.",
      "Constructive participation in the GD—listening and helping unite the group rather than shouting.",
    ],
    beginnerTips: [
      "Attempt every OIR question since there is no negative marking.",
      "Keep your PPDT story grounded in everyday realism—never invent superheroes or unrealistic disasters.",
    ],
    practiceHref: "/academy/day-1",
    practiceLabel: "Practice Day 1 (OIR + PPDT)",
  },
  {
    id: "psych",
    stepNumber: "STAGE II · A",
    dayBadge: "Day 2 · Psychological Battery",
    title: "TAT, WAT, SRT & Self-Description Test (Manasa)",
    plainSummary:
      "A continuous 2.5-hour written session where you respond rapidly to pictures, words, and real-life dilemmas so the Psychologist sees your authentic mindset.",
    whoAssesses: "Psychologist (evaluates written booklets blindly without meeting you face-to-face)",
    eliminationStage: false,
    stepByStepFlow: [
      {
        step: "1. TAT (Thematic Apperception Test)",
        timing: "12 slides × (30s view + 4m write)",
        detail:
          "11 pictures plus Slide 12 (completely blank). Write realistic past-present-future stories showing practical initiative.",
      },
      {
        step: "2. WAT (Word Association Test)",
        timing: "60 words × 15s each (15 mins)",
        detail:
          "Words flash on screen every 15 seconds. Write the first natural, meaningful sentence or thought that comes to mind.",
      },
      {
        step: "3. SRT (Situation Reaction Test)",
        timing: "60 situations in 30 mins",
        detail:
          "Short everyday problems (missing a train, team dispute, emergency). Write crisp, practical actions showing how you resolve them.",
      },
      {
        step: "4. SDT (Self-Description Test)",
        timing: "15 minutes",
        detail:
          "Five short paragraphs describing what your parents, teachers, friends, and you yourself think about you, plus your life aim.",
      },
    ],
    whatAssessorsLookFor: [
      "Natural consistency across all 4 tests—showing genuine values rather than coached 'officer' slogans.",
      "Practical problem-solving, emotional balance, and willingness to take responsibility.",
    ],
    beginnerTips: [
      "Never memorize 'pre-cooked' WAT sentences or TAT stories—psychologists spot artificial patterns immediately.",
      "Aim for 45–50+ thoughtful SRTs rather than rushing sloppy one-word answers.",
    ],
    practiceHref: "/academy/psych",
    practiceLabel: "Practice Psych Battery",
  },
  {
    id: "gto",
    stepNumber: "STAGE II · B",
    dayBadge: "Days 2–4 · GTO Outdoor & Indoor Series",
    title: "9 Group & Individual Tasks on the GTO Ground (Karmana)",
    plainSummary:
      "Over two mornings, you work in a group of ~8–10 chest numbers through discussions, planning maps, outdoor obstacle bridges, a race, an extempore talk, and a solo command task.",
    whoAssesses: "Group Testing Officer (GTO) watching live behaviour, teamwork, and practical ideas",
    eliminationStage: false,
    stepByStepFlow: [
      {
        step: "1. Indoor Phase (GD + GPE)",
        timing: "~65 mins total",
        detail:
          "Two Group Discussions (social/geopolitical topics) followed by a Group Planning Exercise solving concurrent emergencies on a 3D map model.",
      },
      {
        step: "2. Group Obstacles (PGT, HGT, GOR, FGT)",
        timing: "Spread over Day 3 & Day 4",
        detail:
          "Teams cross out-of-bounds gaps using planks, poles, and rope while obeying colour rules (White/Blue/Red), plus the high-energy Snake Race.",
      },
      {
        step: "3. Individual & Command (Lecturette, IO, CT)",
        timing: "~25 mins per candidate",
        detail:
          "A 3-minute extempore speech (Lecturette), 10 solo physical obstacles in 3 minutes (IO), and leading 2–3 subordinates in Command Task (CT).",
      },
    ],
    whatAssessorsLookFor: [
      "Practical ideas (cantilever/fulcrum logic), honest adherence to colour rules, and encouraging teammates.",
      "Calm composure when the GTO introduces sudden constraints during your Command Task.",
    ],
    beginnerTips: [
      "In PGT/HGT, contribute both ideas AND physical help—never stand idle or shout orders without working.",
      "Prepare your 3-minute Lecturette structure (Hook → 3 Points → Way Forward) well before reporting.",
    ],
    practiceHref: "/academy/gto",
    practiceLabel: "Explore All 9 GTO Tasks",
  },
  {
    id: "interview",
    stepNumber: "STAGE II · C",
    dayBadge: "Days 2–4 · Personal Interview",
    title: "1-on-1 Conversation with the Interviewing Officer (Vacha)",
    plainSummary:
      "A 35–60 minute candid conversation inside the IO's office based closely on your PIQ form, covering family, academics, hobbies, daily routine, defence awareness, and situational judgment.",
    whoAssesses: "Interviewing Officer (President or Deputy President of the SSB Board)",
    eliminationStage: false,
    stepByStepFlow: [
      {
        step: "1. Rapport & Rapid-Fire Sequence",
        timing: "First 10–15 mins",
        detail:
          "The IO asks multi-part 'rapid-fire' questions on your hometown, schooling, marks, favourite/weak subjects, and routine to test memory and clarity.",
      },
      {
        step: "2. Deep-Dive & Cross-Questioning",
        timing: "20–30 mins",
        detail:
          "Probing into family bonding, friendships, leadership incidents, failures, and genuine depth in hobbies or sports.",
      },
      {
        step: "3. Situational & Defence Awareness",
        timing: "10–15 mins",
        detail:
          "Practical dilemmas, reasons for joining the Armed Forces, current national/defence affairs, and backup plans.",
      },
    ],
    whatAssessorsLookFor: [
      "Honesty—saying 'I don't know, Sir, I will read up on it' calmly is far better than bluffing.",
      "Backing up claims with real life examples rather than generic adjectives.",
    ],
    beginnerTips: [
      "Know every line of your PIQ thoroughly—gaps in marks, hobbies, or hometown facts are immediately explored.",
      "Practice answering multi-part rapid-fire questions in neat chronological order.",
    ],
    practiceHref: "/interview",
    practiceLabel: "Launch AI Interview Simulator",
  },
  {
    id: "day5",
    stepNumber: "STAGE II FINALE",
    dayBadge: "Day 5 · Conference, Medical & Merit List",
    title: "Final Board Conference, Medical Board & All-India Merit",
    plainSummary:
      "All assessors sit together to decide final recommendations. Candidates briefly meet the full board before results are announced; recommended candidates proceed to Medicals.",
    whoAssesses: "Full Assessor Board (President, Deputy President, Psychologists, GTOs & IOs)",
    eliminationStage: true,
    stepByStepFlow: [
      {
        step: "1. Closing Address & Board Sitting",
        timing: "Morning",
        detail:
          "Before entering, the board discusses your Psych, GTO, and Interview scores internally. You enter for ~1–5 minutes in neat formals.",
      },
      {
        step: "2. Result Declaration",
        timing: "Late Morning / Noon",
        detail:
          "Recommended chest numbers are called out. Non-recommended candidates complete TA formalities and depart.",
      },
      {
        step: "3. Medicals (SMB / AMB) & Merit List",
        timing: "4–6 days + Merit List later",
        detail:
          "Recommended candidates undergo Special Medical Board checks at a Military Hospital, then await the UPSC/Service Headquarters Merit List.",
      },
    ],
    whatAssessorsLookFor: [
      "Consistent personality across all 3 techniques (no sharp contradiction between words, actions, and psychology).",
      "Cheerful, balanced bearing even under the formal atmosphere of the full panel.",
    ],
    beginnerTips: [
      "Never complain negatively about food or peers if asked 'How was your stay?'; offer honest, constructive remarks.",
      "Remember recommendation is Step 1—medical fitness and final merit rank determine Academy Joining Instructions.",
    ],
    practiceHref: "/academy/conference",
    practiceLabel: "Open Conference & Medical Guide",
  },
];

export const SSB_ACRONYM_GLOSSARY = [
  { term: "OIR", meaning: "Officer Intelligence Rating — Day 1 verbal & non-verbal aptitude test." },
  { term: "PPDT", meaning: "Picture Perception & Discussion Test — Day 1 hazy picture story + group discussion." },
  { term: "PIQ", meaning: "Personal Information Questionnaire — Your bio-data form used by the Interviewing Officer & Psychologist." },
  { term: "TAT", meaning: "Thematic Apperception Test — 11 picture stories + 1 blank slide story." },
  { term: "WAT", meaning: "Word Association Test — 60 words shown for 15 seconds each." },
  { term: "SRT", meaning: "Situation Reaction Test — 60 everyday dilemmas answered in 30 minutes." },
  { term: "SDT", meaning: "Self-Description Test — 5 paragraphs on how parents, teachers, friends, and you see yourself." },
  { term: "GD / GPE", meaning: "Group Discussion & Group Planning Exercise — Indoor GTO reasoning & map-planning tasks." },
  { term: "PGT / HGT / FGT", meaning: "Progressive, Half & Final Group Tasks — Outdoor team bridge-building obstacles." },
  { term: "GOR / IO / CT", meaning: "Group Obstacle Race (Snake Race), Individual Obstacles (10 solo tasks), and Command Task." },
  { term: "SMB / AMB", meaning: "Special Medical Board & Appeal Medical Board conducted after SSB recommendation." },
];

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
