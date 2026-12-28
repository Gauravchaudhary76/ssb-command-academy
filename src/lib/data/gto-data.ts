import { GTOTaskGuide } from "@/types/ssb";

export const GTO_TASKS: GTOTaskGuide[] = [
  {
    id: "gd",
    name: "Group Discussion",
    shortCode: "GD",
    phase: "Group Discussions",
    duration: "2 × 20 mins",
    summary:
      "Two back-to-back informal group discussions (one topic chosen by majority from two options, one given directly by the GTO) testing logical reasoning, listening, and cooperative leadership without a designated leader.",
    rules: [
      "No chairperson is appointed; candidates must self-regulate.",
      "Do not look at the GTO while speaking; address the group.",
      "Maintain respectful tone even when disagreeing firmly.",
      "No formal conclusion is mandatory; quality of participation matters.",
    ],
    objectives: [
      "Assess effective intelligence, power of expression, and social adaptability.",
      "Observe whether you build on others' points or shout over teammates.",
    ],
    demonstration: {
      scenario:
        "Topic: 'Should India prioritize indigenous defence manufacturing over urgent foreign procurement?'",
      modelAction:
        "Acknowledge the previous speaker ('Adding to chest no. 4's operational readiness point...'), introduce one structured dimension (short-term deterrence vs. long-term strategic autonomy via iDEX & LCA Tejas), and invite quieter peers naturally.",
    },
    strategies: [
      "Enter early (2nd–4th speaker) with 2–3 crisp factual points rather than a 2-minute monologue.",
      "Use the PESTLE lens (Political, Economic, Social, Tech, Legal, Environmental) to add fresh angles.",
      "Give 3–4 impactful entries of 25–35 seconds each.",
    ],
    commonMistakes: [
      "Trying to dominate by volume or cutting off quieter teammates.",
      "Repeating points already made without adding depth or data.",
      "Getting agitated or staring at the GTO for validation.",
    ],
    evaluationCriteria: [
      "Clarity & logical flow of arguments",
      "Active listening & ability to synthesize group viewpoints",
      "Composure and group acceptability",
    ],
    practicePrompts: [
      "India's Theatre Command transition: strategic necessity vs. inter-service integration challenges.",
      "Impact of AI and autonomous drones on modern border surveillance and warfare.",
      "Agnipath scheme and youth skilling: balancing combat readiness with civil career transition.",
    ],
  },
  {
    id: "gpe",
    name: "Group Planning Exercise",
    shortCode: "GPE",
    phase: "Group Discussions",
    duration: "25–30 mins",
    summary:
      "Candidates study a 3D terrain model with multiple simultaneous emergencies/tasks, write an individual solution in 10 minutes, then discuss and arrive at one common group plan presented by a nominated speaker.",
    rules: [
      "Read the written story card and observe distances, scale, vehicles, and timings on the model.",
      "Do not invent resources not shown on the map or narrative.",
      "Every sub-group must reunite at the final destination/assembly point if specified.",
    ],
    objectives: [
      "Evaluate organizing ability, prioritization under time constraints, and practical resource allocation.",
      "Test consensus-building when merging individual solutions into one group plan.",
    ],
    demonstration: {
      scenario:
        "4 problems simultaneously: injured villager (15 min window), railway track sabotage (40 min before express train), stolen jeep heading toward highway, and college picnic bus breakdown.",
      modelAction:
        "Prioritize life-threatening and time-critical tasks first (medical aid + railway warning via phone/fastest vehicle), split team of 8 into optimal pairs/trios with realistic travel speeds, and specify exact rendezvous timing.",
    },
    strategies: [
      "Always calculate exact time = distance / speed for foot (5 km/h), cycle (15 km/h), jeep (40–50 km/h).",
      "Triage priorities: 1) Saving human life, 2) National/public infrastructure safety, 3) Law & order/property, 4) Original mission.",
      "Keep your written plan bulleted with: Priority, Task Group, Route & Mode, Time Window.",
    ],
    commonMistakes: [
      "Ignoring distance/time math ('a friend runs 12 km in 15 minutes').",
      "Stubbornly defending your written plan instead of adopting a better teammate's idea.",
      "Forgetting to mention communication (calling police/station master) or regrouping.",
    ],
    evaluationCriteria: [
      "Realism of time-distance-resource calculation",
      "Sound prioritization of concurrent problems",
      "Cooperation during common plan synthesis",
    ],
    practicePrompts: [
      "Coastal district cyclone warning: stranded fishing boat, bridge crack before school bus arrival, pharmacy generator fuel shortage, and damaged telecom tower.",
      "Hill highway scenario: landslide blocking ambulance, forest fire near village, lost tourist, and suspicious package near reservoir.",
    ],
  },
  {
    id: "pgt",
    name: "Progressive Group Task",
    shortCode: "PGT",
    phase: "Outdoor Group Tasks",
    duration: "40–45 mins",
    summary:
      "First outdoor task with 4 obstacles of increasing difficulty. The full group must cross from Start Line to Finish Line carrying a load using planks, ballis (poles), and rope while obeying colour rules.",
    rules: [
      "Group Rule: All members + helping material + load must cross each obstacle together.",
      "Colour Rule: White = everyone & material allowed; Red = neither humans nor material may touch; Blue/Yellow = only humans OR specific rules (material cannot touch if restricted by GTO briefing).",
      "Distance Rule: Any gap > 4 ft cannot be jumped; must be bridged.",
      "Rigidity Rule: Two rigid materials cannot be tied together purely to extend length past support limits.",
    ],
    objectives: [
      "Assess practical intelligence (lever, cantilever, fulcrum principles), teamwork, and stamina under progressive complexity.",
    ],
    demonstration: {
      scenario:
        "Gap of 6 ft between two white platforms with a red ground zone and a low blue intermediate drum.",
      modelAction:
        "Place balli as a cantilever anchored by teammate weight on the safe white block to reach the intermediate drum, lay the plank from white to drum, cross load cleanly, then retrieve rear plank before advancing.",
    },
    strategies: [
      "Master basic mechanics: fulcrum-lever, counterweight cantilever, A-frame, and rope hitching.",
      "Offer ideas clearly AND physically execute others' good ideas without sulking.",
      "Never leave helping material behind (GTO calls out violations).",
    ],
    commonMistakes: [
      "Breaking colour/infinity-line rules repeatedly in haste.",
      "Standing idle at the back or shouting instructions without touching the plank.",
      "Overcomplicating simple 4-foot bridges.",
    ],
    evaluationCriteria: [
      "Functional, physics-sound ideas",
      "Rule discipline & honesty (self-reporting fouls)",
      "Active physical contribution & encouragement",
    ],
    practicePrompts: [
      "Design a cantilever bridge across a 7 ft red zone using one 6 ft plank, one 5 ft balli, and a rope.",
    ],
  },
  {
    id: "hgt",
    name: "Half Group Task",
    shortCode: "HGT",
    phase: "Outdoor Group Tasks",
    duration: "15–20 mins",
    summary:
      "The group is split into two halves (4–5 candidates each) to solve one obstacle. Smaller team size gives quieter candidates clear visibility to demonstrate initiative.",
    rules: [
      "Same colour, distance, group, and rigidity rules as PGT.",
      "Fewer hands available for counterweights—requires smarter weight distribution.",
    ],
    objectives: [
      "Give reserved or overshadowed candidates room to lead and showcase practical problem-solving.",
    ],
    demonstration: {
      scenario: "4 candidates must cross a split drum structure with a hanging tyre target.",
      modelAction:
        "Use two candidates to anchor the plank tail on the start platform while the lightest candidate crosses to secure the tyre loop and establish forward anchor.",
    },
    strategies: [
      "If you were quiet in PGT, step forward calmly in HGT with concrete structural ideas.",
      "Communicate weight-shift warnings before anyone steps onto a plank.",
    ],
    commonMistakes: [
      "Rushing blindly thinking fewer people means easier rules.",
      "Letting one person do all the thinking while 3 just hold poles.",
    ],
    evaluationCriteria: [
      "Initiative in a smaller squad",
      "Precision of structural execution",
      "Clear communication",
    ],
    practicePrompts: [
      "Solve a 3-point elevated drum crossing with only 4 team members available for counterweight.",
    ],
  },
  {
    id: "io",
    name: "Individual Obstacles",
    shortCode: "IO",
    phase: "Individual & Command",
    duration: "3 mins per candidate",
    summary:
      "10 numbered obstacles carrying points 1 to 10 (Single Jump, Double Ditch, Tiger Leap, Burma Bridge, Tarzan Swing, Commando Walk, Balancing Beam, Screen Jump, Rope Climb, etc.) completed solo in 3 minutes.",
    rules: [
      "You may attempt obstacles in any sequence.",
      "Once all 10 are finished within 3 minutes, you may repeat high-point obstacles for extra points.",
      "Follow safety instructions on high platforms (e.g., Burma Bridge / Tiger Leap).",
    ],
    objectives: [
      "Test physical stamina, courage, agility, and smart route planning under a 3-minute clock.",
    ],
    demonstration: {
      scenario: "Ground layout has obstacles 1–10 arranged in a loop.",
      modelAction:
        "Plan an anti-clockwise or cluster route minimizing dead-sprint gaps; breathe steadily on balancing beams so speed doesn't cause slips; repeat #9 or #10 if 30 seconds remain.",
    },
    strategies: [
      "Build grip strength, 2.4 km running endurance, and core balance weeks before SSB.",
      "Never hesitate at height obstacles—commit cleanly with proper landing form.",
    ],
    commonMistakes: [
      "Sprinting blindly without noticing layout, wasting 30 seconds zigzagging.",
      "Skipping safety grip on Burma Bridge or rushing Balance Beam.",
    ],
    evaluationCriteria: [
      "Stamina & agility",
      "Composure at heights / hesitation recovery",
      "Route planning efficiency",
    ],
    practicePrompts: [
      "Map a 10-obstacle route prioritizing flow between Rope Climb, Tiger Leap, and Double Ditch.",
    ],
  },
  {
    id: "gor",
    name: "Group Obstacle Race (Snake Race)",
    shortCode: "GOR",
    phase: "Outdoor Group Tasks",
    duration: "15–20 mins",
    summary:
      "Teams race across 6 obstacles carrying a rolled heavy tent/canvas 'snake' on their shoulders while chanting a war cry, testing spirit, coordination, and rule compliance.",
    rules: [
      "The snake must never touch the ground.",
      "Every team member must maintain contact with the snake except where obstacles specifically forbid it (e.g., Spider Web).",
      "Time penalties are added for touching red zones or dropping the snake.",
    ],
    objectives: [
      "Observe group spirit, cheerfulness under physical load, and helping weaker teammates over walls.",
    ],
    demonstration: {
      scenario: "Crossing a 6 ft wall and Spider Web with the heavy snake.",
      modelAction:
        "Two taller cadets climb first, pull the snake head cleanly over while two below boost shorter teammates; keep chanting to sustain rhythm.",
    },
    strategies: [
      "Look out for teammates struggling at walls—a timely shoulder boost wins the group time.",
      "Stay honest if a foul occurs; accept GTO penalties sportingly and push forward.",
    ],
    commonMistakes: [
      "Abandoning slower teammates to finish first.",
      "Arguing with the GTO over penalty stops.",
    ],
    evaluationCriteria: [
      "Team cohesion & selfless assistance",
      "Energy, enthusiasm & resilience",
      "Rule adherence under fatigue",
    ],
    practicePrompts: [
      "Plan teammate positioning (front/middle/tail) for a 6-obstacle Snake Race squad.",
    ],
  },
  {
    id: "lecturette",
    name: "Lecturette",
    shortCode: "LEC",
    phase: "Individual & Command",
    duration: "3 mins prep + 3 mins talk",
    summary:
      "Each candidate draws a card with 4 topics (varying from geopolitical/defence to social/abstract), prepares silently for 3 minutes, and delivers an extempore 3-minute speech standing before the group.",
    rules: [
      "Choose 1 of the 4 topics on your card.",
      "3 minutes preparation without notes/devices; 3 minutes delivery (warning bell at 2:30).",
      "Speak directly to the group with steady eye contact.",
    ],
    objectives: [
      "Test power of expression, mental organization under 3-minute pressure, general awareness, and poise.",
    ],
    demonstration: {
      scenario: "Card topics: 1) Indo-Pacific Security, 2) Cybersecurity, 3) Role of Sports, 4) Failure as a Teacher.",
      modelAction:
        "Pick the topic with deepest factual recall (e.g., Indo-Pacific Security). Use 3-min prep to outline: Hook/Definition (30s) → 3 Core Pillars (100s) → India's Role/Way Forward (30s) → Crisp Conclusion (20s).",
    },
    strategies: [
      "Practice the 30-100-30-20 timer structure daily in front of a mirror or voice recorder.",
      "Avoid filler words ('basically', 'like', 'umm'); pause for 1 second instead.",
    ],
    commonMistakes: [
      "Picking a trendy topic you know little about and running out of content at 90 seconds.",
      "Rushing speech rate or staring at the ground.",
    ],
    evaluationCriteria: [
      "Clarity of structure & diction",
      "Relevance & factual depth",
      "Confidence, posture & time control",
    ],
    practicePrompts: [
      "Space Situational Awareness & Defence Space Agency",
      "Uniform Civil Code: Constitutional Vision vs. Practical Dialogue",
      "Importance of Mental Fitness in High-Stress Careers",
    ],
  },
  {
    id: "ct",
    name: "Command Task",
    shortCode: "CT",
    phase: "Individual & Command",
    duration: "10–15 mins",
    summary:
      "You are appointed Commander of a task! After a short informal chat with the GTO, you select 2–3 subordinates from your group, brief them clearly, and lead them across a customized obstacle.",
    rules: [
      "Subordinates must ONLY follow your explicit commands—they cannot offer unsolicited solutions.",
      "All PGT colour/distance/rigidity rules apply.",
      "GTO may dynamically introduce extra difficulty ('this block is now bombed/red') to test composure.",
    ],
    objectives: [
      "Assess command presence, clear briefing, stress composure when plans break, and tactical adaptability.",
    ],
    demonstration: {
      scenario: "GTO suddenly declares the main central drum 'out of bounds' mid-task.",
      modelAction:
        "Stay calm, say 'Hold on, team—let's re-evaluate,' inspect alternative support angles, reposition the balli as a diagonal lever, and instruct subordinates clearly by chest number.",
    },
    strategies: [
      "Brief subordinates concisely before starting: explain the objective, colour rules, and safety.",
      "Call subordinates politely ('Chest No. 5, please hold the plank tail steady')—command is firm, never rude.",
      "Select subordinates you work smoothly with, not necessarily the loudest people.",
    ],
    commonMistakes: [
      "Doing all physical work alone while subordinates stand idle.",
      "Panicking or snapping at subordinates when the GTO adds a dynamic obstacle.",
    ],
    evaluationCriteria: [
      "Clarity & firmness of command",
      "Calm adaptation when GTO changes constraints",
      "Effective use of subordinate manpower",
    ],
    practicePrompts: [
      "Your central support platform is suddenly marked RED mid-crossing. How do you brief your 2 subordinates to pivot?",
    ],
  },
  {
    id: "fgt",
    name: "Final Group Task",
    shortCode: "FGT",
    phase: "Outdoor Group Tasks",
    duration: "15–20 mins",
    summary:
      "The concluding outdoor group task reunites the full group for one final obstacle—giving the GTO a last look at team synergy, energy, and consistency after all individual assessments.",
    rules: [
      "Same PGT rules apply across the final obstacle.",
      "Entire group + load + helping material must cross cleanly.",
    ],
    objectives: [
      "Confirm consistency of cooperation and group morale at the end of the GTO series.",
    ],
    demonstration: {
      scenario: "High horizontal structure with dual hanging hooks.",
      modelAction:
        "Execute smoothly with minimal verbal clutter, divide into anchor and forward-bridge roles instantly, and finish strong.",
    },
    strategies: [
      "Stay just as supportive and disciplined as in PGT, even if tired.",
      "Use concise callouts so the group moves like a trained unit.",
    ],
    commonMistakes: [
      "Mentally checking out because you think selection is already decided.",
      "Creating chaos because everyone tries to give final-impression orders.",
    ],
    evaluationCriteria: [
      "Sustained team spirit & composure",
      "Clean execution with minimal friction",
    ],
    practicePrompts: [
      "Coordinate a full 8-person team with zero verbal argument through a dual-plank crossing.",
    ],
  },
];
