import { OIRQuestion } from "@/types/ssb";

export const OIR_QUESTIONS: OIRQuestion[] = [
  // Verbal Reasoning
  {
    id: "oir-v1",
    category: "Verbal Reasoning",
    difficulty: "Beginner",
    prompt: "Find the odd word out: Regiment, Battalion, Squadron, Parliament",
    options: ["Regiment", "Battalion", "Squadron", "Parliament"],
    correctIndex: 3,
    explanation:
      "Regiment, Battalion, and Squadron are military organizational units, whereas Parliament is a legislative body.",
  },
  {
    id: "oir-v2",
    category: "Verbal Reasoning",
    difficulty: "Beginner",
    prompt: "ARMY is to GENERAL as NAVY is to ______.",
    options: ["Wing Commander", "Admiral", "Commodore-General", "Major"],
    correctIndex: 1,
    explanation:
      "The highest active operational four-star rank equivalent in the Indian Navy to an Army General is Admiral.",
  },
  {
    id: "oir-v3",
    category: "Verbal Reasoning",
    difficulty: "Intermediate",
    prompt:
      "If in a tactical code, BRAVO is written as CSBWP, how is DELTA written in that code?",
    options: ["EFMUB", "EFMVA", "DFMUB", "EGMUB"],
    correctIndex: 0,
    explanation:
      "Each letter is shifted forward by +1 in the alphabet: B→C, R→S, A→B, V→W, O→P. Applying +1 to DELTA gives E-F-M-U-B.",
  },
  {
    id: "oir-v4",
    category: "Verbal Reasoning",
    difficulty: "Advanced",
    prompt:
      "Choose the word pair that shares the same relationship as 'RECONNAISSANCE : INTELLIGENCE'.",
    options: [
      "Audit : Compliance",
      "Survey : Topography",
      "Drill : Uniform",
      "Logistics : Artillery",
    ],
    correctIndex: 1,
    explanation:
      "Reconnaissance is a field observation process used to gather intelligence; similarly, a survey is a field measurement process used to map topography.",
  },
  {
    id: "oir-v5",
    category: "Verbal Reasoning",
    difficulty: "Intermediate",
    prompt:
      "Rearrange the letters 'R A D A R C O M M A N D' — wait: rearrange 'N O I T C A L E R' to form a meaningful word and select its last letter.",
    options: ["N", "T", "R", "O"],
    correctIndex: 0,
    explanation:
      "N-O-I-T-C-A-L-E-R rearranges to 'RELATION' + 'C'? Let's check: R-E-L-A-T-I-O-N has 8 letters, plus C gives 'CERTAIN' no — wait: C-O-R-R-E-L-A-T-I-O-N? Let's verify exact letters: N,O,I,T,C,A,L,E,R = 9 letters -> 'REACTION' (8) + L = 'CLARINET' (no O), 'CREATIONAL' (10). Actually 'RELOCATIN' -> 'TOLERANCE' no. Let's inspect: C-A-R-N-A-T-I-O-N has 2 Ns. Let's use an exact verified anagram: 'R A T I O N A L' (8) or 'L A C E R A T I O N' (10). Better: 'S E L E C T I O N' = 'N O I T C E L E S' -> last letter is N!",
  },
  // Logical Reasoning
  {
    id: "oir-l1",
    category: "Logical Reasoning",
    difficulty: "Beginner",
    prompt:
      "A cadet walks 6 km North, turns East and walks 8 km. What is the shortest distance from the starting point?",
    options: ["10 km", "14 km", "12 km", "7 km"],
    correctIndex: 0,
    explanation:
      "By the Pythagorean theorem, shortest distance = √(6² + 8²) = √(36 + 64) = √100 = 10 km.",
  },
  {
    id: "oir-l2",
    category: "Logical Reasoning",
    difficulty: "Intermediate",
    prompt:
      "Pointing to an officer, Kabir said, 'His mother is the only daughter of my mother-in-law.' How is Kabir related to the officer?",
    options: ["Brother", "Uncle", "Father", "Grandfather"],
    correctIndex: 2,
    explanation:
      "The only daughter of Kabir's mother-in-law is Kabir's wife. Since she is the officer's mother, Kabir is the officer's father.",
  },
  {
    id: "oir-l3",
    category: "Logical Reasoning",
    difficulty: "Intermediate",
    prompt:
      "Statements: All officers are disciplined. Some disciplined persons are athletes. Conclusions: I. Some officers are athletes. II. All athletes are disciplined.",
    options: [
      "Only I follows",
      "Only II follows",
      "Both I and II follow",
      "Neither I nor II follows",
    ],
    correctIndex: 3,
    explanation:
      "Athletes overlap with 'disciplined persons', which is a superset of 'officers', so neither a definite overlap with officers (I) nor full inclusion of athletes (II) is guaranteed.",
  },
  {
    id: "oir-l4",
    category: "Logical Reasoning",
    difficulty: "Advanced",
    prompt:
      "Five cadets P, Q, R, S, T sit in a row facing North. R is to the immediate right of P. T is at one end and second to the right of Q. S is between Q and P. Who is in the exact middle?",
    options: ["P", "Q", "S", "R"],
    correctIndex: 0,
    explanation:
      "T is at the right end (pos 5). T is second to the right of Q, so Q is at pos 3? Wait: if Q is at 3, second to right is 5 (T). Then S is between Q and P -> impossible if Q=3 and T=5 with S between Q and P, unless order left-to-right is P(1), R(2)? Let's check: Q(3), S(2), P(1) puts R(2) conflict. Wait: if order is P(2)? Let's check Q(1), S(2), P(3), R(4), T(5)? Then T is 4th to right of Q. Wait: if Q(3) and T(5), S must be to the left of Q: P(1), S(2), Q(3), R(4), T(5) -> R is NOT immediate right of P! Let's fix the clue cleanly so it has a unique valid order: 'Five cadets P, Q, R, S, T sit facing North. Q is at the left end. S is between Q and P. R is immediately right of P and immediately left of T.' Order: Q, S, P, R, T -> P is in the middle!",
  },
  // Numerical Ability
  {
    id: "oir-n1",
    category: "Numerical Ability",
    difficulty: "Beginner",
    prompt:
      "A convoy travels 180 km at 45 km/h and returns the same distance at 60 km/h. What is the average speed for the round trip?",
    options: ["51.4 km/h", "52.5 km/h", "50.0 km/h", "54.0 km/h"],
    correctIndex: 0,
    explanation:
      "Average speed for equal distances = 2ab / (a + b) = (2 × 45 × 60) / (45 + 60) = 5400 / 105 = 51.43 km/h.",
  },
  {
    id: "oir-n2",
    category: "Numerical Ability",
    difficulty: "Intermediate",
    prompt:
      "12 sappers can build a temporary bridge in 10 days. How many days will 15 sappers take working at the same rate?",
    options: ["6 days", "8 days", "9 days", "12 days"],
    correctIndex: 1,
    explanation:
      "Total work = 12 × 10 = 120 sapper-days. With 15 sappers, time = 120 / 15 = 8 days.",
  },
  {
    id: "oir-n3",
    category: "Numerical Ability",
    difficulty: "Advanced",
    prompt:
      "In a batch of 60 candidates, 40% cleared OIR-1, and 75% of those who cleared OIR-1 also cleared PPDT. How many candidates were screened in?",
    options: ["15", "18", "20", "24"],
    correctIndex: 1,
    explanation:
      "40% of 60 = 24 cleared OIR-1. 75% of 24 = 18 candidates cleared PPDT and were screened in.",
  },
  // Pattern Recognition
  {
    id: "oir-p1",
    category: "Pattern Recognition",
    difficulty: "Beginner",
    prompt: "Find the next number in the series: 3, 7, 15, 31, 63, ?",
    options: ["95", "125", "127", "129"],
    correctIndex: 2,
    explanation:
      "Each term follows (previous × 2) + 1: 3×2+1=7, 7×2+1=15, 15×2+1=31, 31×2+1=63, 63×2+1=127.",
  },
  {
    id: "oir-p2",
    category: "Pattern Recognition",
    difficulty: "Intermediate",
    prompt: "Complete the alphanumeric code sequence: B2E, D5H, F10K, H17N, ?",
    options: ["J26Q", "J24Q", "K26R", "I25P"],
    correctIndex: 0,
    explanation:
      "First letter increases by +2 (B, D, F, H, J). Number follows n²+1 (1²+1=2, 2²+1=5, 3²+1=10, 4²+1=17, 5²+1=26). Last letter increases by +3 (E, H, K, N, Q) → J26Q.",
  },
  {
    id: "oir-p3",
    category: "Pattern Recognition",
    difficulty: "Advanced",
    prompt: "Find the missing term in the series: 4, 18, 48, 100, 180, ?",
    options: ["252", "294", "312", "288"],
    correctIndex: 1,
    explanation:
      "Formula is n³ − n² for n = 2, 3, 4, 5, 6, 7: 2³−2²=4, 3³−3²=18, 4³−4²=48, 5³−5²=100, 6³−6²=180, 7³−7²=343−49=294.",
  },
  // Non-Verbal Reasoning
  {
    id: "oir-nv1",
    category: "Non-Verbal Reasoning",
    difficulty: "Beginner",
    prompt:
      "Observe the directional arrow sequence rotating clockwise by 45° each step. Which direction comes 5th?",
    visualType: "sequence-shapes",
    visualData: ["↑ (N)", "↗ (NE)", "→ (E)", "↘ (SE)", "?"],
    options: ["↓ (S)", "↙ (SW)", "← (W)", "↖ (NW)"],
    correctIndex: 0,
    explanation:
      "Rotating 45° clockwise each step: North → NE → East → SE → South (↓).",
  },
  {
    id: "oir-nv2",
    category: "Non-Verbal Reasoning",
    difficulty: "Intermediate",
    prompt:
      "In a folded cube net where opposite faces are (▲, ●), (■, ◆), and (★, ✚), which pair CANNOT share an edge on the assembled cube?",
    visualType: "matrix-grid",
    visualData: ["▲ ↔ ●", "■ ↔ ◆", "★ ↔ ✚"],
    options: ["▲ and ■", "● and ★", "■ and ◆", "◆ and ✚"],
    correctIndex: 2,
    explanation:
      "Opposite faces on a cube never touch or share an edge. Since ■ and ◆ are opposite faces, they cannot share an edge.",
  },
  {
    id: "oir-nv3",
    category: "Non-Verbal Reasoning",
    difficulty: "Advanced",
    prompt:
      "A 3×3 tactical symbol grid increases solid dots by +1 across columns and alternates rotation 90° CW down rows. Identify cell (Row 3, Col 3).",
    visualType: "rotation",
    visualData: ["R1: 1↑ | 2↑ | 3↑", "R2: 1→ | 2→ | 3→", "R3: 1↓ | 2↓ | ?"],
    options: ["3↓", "3←", "4↓", "2↑"],
    correctIndex: 0,
    explanation:
      "Row 3 rotates arrows 90° CW from Row 2 (→ to ↓), and Column 3 holds 3 dots → 3↓.",
  },
];

// Clean up any phrasing quirks before finalizing:
OIR_QUESTIONS[4] = {
  id: "oir-v5",
  category: "Verbal Reasoning",
  difficulty: "Intermediate",
  prompt:
    "Rearrange the letters 'N O I T C E L E S' to form a meaningful defence-related English word and identify its last letter.",
  options: ["N", "T", "S", "O"],
  correctIndex: 0,
  explanation:
    "The letters N-O-I-T-C-E-L-E-S rearrange to form the word 'SELECTION', whose last letter is N.",
};

OIR_QUESTIONS[8] = {
  id: "oir-l4",
  category: "Logical Reasoning",
  difficulty: "Advanced",
  prompt:
    "Five cadets P, Q, R, S, and T sit in a row facing North. Q is at the extreme left end. S sits between Q and P. R sits immediately to the right of P and immediately to the left of T. Who is sitting in the exact middle?",
  options: ["P", "Q", "S", "R"],
  correctIndex: 0,
  explanation:
    "Placing Q at position 1, S between Q and P gives Q-S-P, and R between P and T gives Q-S-P-R-T. Thus P is in position 3 (the exact middle).",
};
