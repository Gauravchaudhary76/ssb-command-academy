export interface DefenceBriefItem {
  id: string;
  title: string;
  category:
    | "Indian Army"
    | "Indian Navy"
    | "Indian Air Force"
    | "Operations & Exercises"
    | "Weapons & Platforms"
    | "Current Affairs";
  summary: string;
  keyFacts: string[];
  publishedDate: string;
  sourceName: string;
  sourceUrl: string;
}

export interface RankComparisonRow {
  army: string;
  navy: string;
  airForce: string;
  level: string;
}

export interface CommandHQ {
  service: "Army" | "Navy" | "Air Force" | "Tri-Service";
  command: string;
  headquarters: string;
  role: string;
}

export interface DefenceQuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const RANK_EQUIVALENCE: RankComparisonRow[] = [
  { level: "4-Star", army: "General", navy: "Admiral", airForce: "Air Chief Marshal" },
  { level: "3-Star", army: "Lieutenant General", navy: "Vice Admiral", airForce: "Air Marshal" },
  { level: "2-Star", army: "Major General", navy: "Rear Admiral", airForce: "Air Vice Marshal" },
  { level: "1-Star", army: "Brigadier", navy: "Commodore", airForce: "Air Commodore" },
  { level: "Senior Field", army: "Colonel", navy: "Captain", airForce: "Group Captain" },
  { level: "Field", army: "Lieutenant Colonel", navy: "Commander", airForce: "Wing Commander" },
  { level: "Mid-Level", army: "Major", navy: "Lieutenant Commander", airForce: "Squadron Leader" },
  { level: "Junior", army: "Captain", navy: "Lieutenant", airForce: "Flight Lieutenant" },
  { level: "Commissioned", army: "Lieutenant", navy: "Sub Lieutenant", airForce: "Flying Officer" },
];

export const COMMAND_HQS: CommandHQ[] = [
  { service: "Army", command: "Northern Command", headquarters: "Udhampur", role: "J&K and Ladakh operational sector" },
  { service: "Army", command: "Western Command", headquarters: "Chandimandir", role: "Punjab & Western border deterrence" },
  { service: "Army", command: "South Western Command", headquarters: "Jaipur", role: "Desert & semi-desert mechanized sector" },
  { service: "Army", command: "Southern Command", headquarters: "Pune", role: "Peninsular & western desert frontage" },
  { service: "Army", command: "Central Command", headquarters: "Lucknow", role: "Middle sector & Uttaranchal/Central India" },
  { service: "Army", command: "Eastern Command", headquarters: "Kolkata", role: "North-East & LAC eastern sector" },
  { service: "Army", command: "ARTRAC (Training Command)", headquarters: "Shimla", role: "Doctrine & institutional training" },
  { service: "Navy", command: "Western Naval Command", headquarters: "Mumbai", role: "Arabian Sea & primary carrier/surface fleet" },
  { service: "Navy", command: "Eastern Naval Command", headquarters: "Visakhapatnam", role: "Bay of Bengal & strategic submarine base" },
  { service: "Navy", command: "Southern Naval Command", headquarters: "Kochi", role: "Training command of the Indian Navy" },
  { service: "Air Force", command: "Western Air Command", headquarters: "New Delhi", role: "Largest operational air command" },
  { service: "Air Force", command: "Eastern Air Command", headquarters: "Shillong", role: "North-East air defence & transport ops" },
  { service: "Air Force", command: "South Western Air Command", headquarters: "Gandhinagar", role: "Western & maritime air sector" },
  { service: "Air Force", command: "Central Air Command", headquarters: "Prayagraj", role: "Central heartland air logistics & support" },
  { service: "Air Force", command: "Southern Air Command", headquarters: "Thiruvananthapuram", role: "Peninsular & IOR maritime air reach" },
  { service: "Air Force", command: "Training Command (IAF)", headquarters: "Bengaluru", role: "Flying & ground training establishments" },
  { service: "Air Force", command: "Maintenance Command", headquarters: "Nagpur", role: "Depot overhaul & aviation logistics" },
  { service: "Tri-Service", command: "Andaman & Nicobar Command", headquarters: "Sri Vijaya Puram (Port Blair)", role: "India's first integrated tri-service command" },
  { service: "Tri-Service", command: "Strategic Forces Command", headquarters: "New Delhi", role: "Nuclear command & strategic deterrence" },
];

export const DEFENCE_BRIEFINGS: DefenceBriefItem[] = [
  {
    id: "db-1",
    title: "Indigenous Aircraft Carrier INS Vikrant & Carrier Battle Group Readiness",
    category: "Indian Navy",
    summary:
      "INS Vikrant (IAC-1), built at Cochin Shipyard Limited, reinforces India's blue-water capability in the Indian Ocean Region alongside INS Vikramaditya.",
    keyFacts: [
      "Displacement ~45,000 tonnes with STOBAR (Short Take-Off But Arrested Recovery) deck.",
      "Over 75% indigenous content across steel, propulsion integration, and combat systems.",
      "Supports MiG-29K, MH-60R, ALH, and future Twin Engine Deck-Based Fighters (TEDBF).",
    ],
    publishedDate: "2026-08-15",
    sourceName: "Press Information Bureau (MoD)",
    sourceUrl: "https://pib.gov.in/ministryPage.aspx?ministryId=14",
  },
  {
    id: "db-2",
    title: "LCA Tejas Mk-1A & Aatmanirbhar Aerospace Fleet Expansion",
    category: "Indian Air Force",
    summary:
      "HAL's Light Combat Aircraft Tejas Mk-1A introduces AESA radar, BVR Astra compatibility, electronic warfare suite, and mid-air refuelling to modernize IAF tactical squadrons.",
    keyFacts: [
      "Single-engine, tailless compound delta-wing multirole fighter.",
      "Designed by ADA and manufactured by HAL with >60% indigenous LRUs.",
      "Complements Rafale, Su-30MKI, and upcoming AMCA 5th-gen programme.",
    ],
    publishedDate: "2026-09-10",
    sourceName: "Ministry of Defence / PIB",
    sourceUrl: "https://mod.gov.in/",
  },
  {
    id: "db-3",
    title: "Integrated Theatre Commands & Jointmanship Architecture",
    category: "Current Affairs",
    summary:
      "The Department of Military Affairs continues structural reforms toward joint logistics, shared air defence nodes, and integrated theatre commands for unified multi-domain operations.",
    keyFacts: [
      "Led operationally through the Chief of Defence Staff (CDS) and HQ IDS.",
      "Focuses on joint training, common procurement, and tri-service communications.",
      "Builds upon operational lessons from Andaman & Nicobar Command.",
    ],
    publishedDate: "2026-10-05",
    sourceName: "PIB Defence Releases",
    sourceUrl: "https://pib.gov.in/",
  },
  {
    id: "db-4",
    title: "Key Bilateral & Multilateral Exercises (Yudh Abhyas, Malabar, Tarang Shakti)",
    category: "Operations & Exercises",
    summary:
      "Understanding India's defence diplomacy through joint exercises is frequently tested in SSB Personal Interviews and Lecturette cards.",
    keyFacts: [
      "Malabar: India, US, Japan, Australia maritime interoperability exercise.",
      "Yudh Abhyas / Vajra Prahar: India–US Army & Special Forces exercises.",
      "Tarang Shakti: IAF's flagship multinational air combat exercise.",
      "Shakti / Varuna / Garuda: India–France Army, Navy, and Air Force exercises.",
    ],
    publishedDate: "2026-11-02",
    sourceName: "Ministry of Defence Annual Review",
    sourceUrl: "https://mod.gov.in/documents/annual-report",
  },
  {
    id: "db-5",
    title: "Pinaka Extended Range, BrahMos & Akash-NG Air Defence Systems",
    category: "Weapons & Platforms",
    summary:
      "DRDO-developed tactical missile and artillery systems form the backbone of India's standoff deterrence and layered air defence.",
    keyFacts: [
      "BrahMos: Supersonic cruise missile (Mach 2.8–3.0) with land, sea, and air variants.",
      "Pinaka MBRL: Multi-barrel rocket launcher with guided precision variants.",
      "Akash-NG: Next-generation surface-to-air missile with active RF seeker.",
    ],
    publishedDate: "2026-07-22",
    sourceName: "DRDO Official Portal",
    sourceUrl: "https://www.drdo.gov.in/",
  },
  {
    id: "db-6",
    title: "Historic Milestones: Operation Vijay (1999), Operation Meghdoot (1984) & 1971 Liberation",
    category: "Indian Army",
    summary:
      "Know the strategic context, leadership lessons, and terrain challenges of landmark Indian Armed Forces operations.",
    keyFacts: [
      "Operation Meghdoot (1984): Pre-emptive securing of the Siachen Glacier heights.",
      "Operation Vijay (1999): Kargil high-altitude counter-intrusion joint operation (with IAF Op Safed Sagar).",
      "1971 Indo-Pak War: Rapid tri-service campaign leading to the creation of Bangladesh.",
    ],
    publishedDate: "2026-07-26",
    sourceName: "Indian Army Official Portal",
    sourceUrl: "https://indianarmy.nic.in/",
  },
];

export const DEFENCE_QUIZZES: DefenceQuizQuestion[] = [
  {
    id: "dq-1",
    topic: "Commands & Formations",
    question: "Where is the Headquarters of the Indian Army's Training Command (ARTRAC) located?",
    options: ["Pune", "Shimla", "Udhampur", "Lucknow"],
    correctIndex: 1,
    explanation: "ARTRAC (Army Training Command) is headquartered in Shimla, Himachal Pradesh.",
  },
  {
    id: "dq-2",
    topic: "Military Ranks",
    question: "Which Indian Air Force rank is directly equivalent to a Rear Admiral in the Indian Navy?",
    options: ["Air Commodore", "Air Vice Marshal", "Air Marshal", "Group Captain"],
    correctIndex: 1,
    explanation: "A 2-star Rear Admiral (Navy) equals Major General (Army) and Air Vice Marshal (IAF).",
  },
  {
    id: "dq-3",
    topic: "Military Exercises",
    question: "Which three exercises represent India's bilateral military drills with France across Army, Navy, and Air Force?",
    options: [
      "Surya Kiran, Naseem-Al-Bahr, Cope India",
      "Shakti, Varuna, Garuda",
      "Dharma Guardian, Jimex, Veer Guardian",
      "Mitra Shakti, SlINEX, Pitch Black",
    ],
    correctIndex: 1,
    explanation: "India–France exercises are Shakti (Army), Varuna (Navy), and Garuda (Air Force).",
  },
  {
    id: "dq-4",
    topic: "Defence Operations",
    question: "Which Indian Air Force operation supported the Indian Army during the 1999 Kargil Conflict?",
    options: ["Operation Cactus", "Operation Safed Sagar", "Operation Rahat", "Operation Pawan"],
    correctIndex: 1,
    explanation: "Operation Safed Sagar was the IAF's high-altitude air support campaign alongside the Army's Operation Vijay.",
  },
  {
    id: "dq-5",
    topic: "Commands & Formations",
    question: "Which Indian Naval Command serves as the Training Command of the Indian Navy?",
    options: ["Eastern Naval Command", "Western Naval Command", "Southern Naval Command", "Andaman & Nicobar Command"],
    correctIndex: 2,
    explanation: "Southern Naval Command, headquartered at Kochi, is the Training Command of the Indian Navy.",
  },
  {
    id: "dq-6",
    topic: "Weapons & Platforms",
    question: "What type of take-off and recovery architecture does India's indigenous carrier INS Vikrant use?",
    options: ["CATOBAR", "STOBAR", "VTOL only", "Heli-carrier deck"],
    correctIndex: 1,
    explanation: "INS Vikrant uses STOBAR (Short Take-Off But Arrested Recovery) with a ski-jump ramp.",
  },
];
