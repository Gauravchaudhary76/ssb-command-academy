export interface VirtualGDPeer {
  name: string;
  chestNo: string;
  persona: string;
  style: string;
}

export const VIRTUAL_GD_PEERS: VirtualGDPeer[] = [
  {
    name: "Rohan",
    chestNo: "Chest 03",
    persona: "Strategic Thinker",
    style: "Focuses on geopolitics, deterrence, and long-term capability.",
  },
  {
    name: "Ananya",
    chestNo: "Chest 07",
    persona: "Data & Budget Pragmatist",
    style: "Challenges lofty claims with fiscal cost, timelines, and execution hurdles.",
  },
  {
    name: "Kabir",
    chestNo: "Chest 11",
    persona: "Contrarian Debater",
    style: "Pushes back firmly to test whether you stay calm or get defensive.",
  },
  {
    name: "Meera",
    chestNo: "Chest 14",
    persona: "People & Ground Impact",
    style: "Highlights social, human, and training realities on the ground.",
  },
  {
    name: "Vikram",
    chestNo: "Chest 18",
    persona: "Consensus Synthesizer",
    style: "Connects competing ideas and steers the group toward balanced conclusions.",
  },
];

export const VIRTUAL_GD_TOPICS = [
  {
    id: "gd-theatre",
    title: "India's Integrated Theatre Commands: Strategic Necessity vs. Inter-Service Friction",
    prompt:
      "Debate whether tri-service Theatre Commands should be accelerated immediately or phased gradually after joint logistics and communication standards mature.",
  },
  {
    id: "gd-ai-warfare",
    title: "Autonomous Drones & AI in Modern Warfare: Force Multiplier or Escalation Risk?",
    prompt:
      "Discuss how India should balance autonomous unmanned systems with human-in-the-loop command accountability along mountain and maritime borders.",
  },
  {
    id: "gd-indigenisation",
    title: "Aatmanirbhar Defence Manufacturing vs. Urgent Foreign Procurement",
    prompt:
      "Should the Armed Forces accept longer indigenous development timelines (Tejas/AMCA/Submarines) or rely on fast-track imports to prevent capability gaps?",
  },
  {
    id: "gd-youth-service",
    title: "Short-Term Military Service & National Youth Preparedness",
    prompt:
      "Evaluate the operational pros, veteran transition challenges, and civic discipline benefits of short-tenure military service models.",
  },
];

export interface GPEScenario {
  id: string;
  title: string;
  briefing: string;
  teamSize: number;
  startTime: string;
  rendezvousDeadline: string;
  mapNodes: Array<{ id: string; label: string; x: number; y: number; kind: "town" | "hazard" | "base" | "road" }>;
  mapEdges: Array<{ from: string; to: string; distanceKm: number; note: string }>;
  problems: Array<{ id: string; title: string; urgency: string; location: string }>;
  availableResources: string[];
  idealApproach: string[];
}

export const GPE_SCENARIOS: GPEScenario[] = [
  {
    id: "gpe-cyclone",
    title: "Coastal District Flood & Bridge Sabotage Crisis",
    briefing:
      "You are a group of 8 NCC cadets returning in a mini-jeep (50 km/h) from Camp Base toward Town Shantipur by 18:00 hrs. It is currently 15:30 hrs. At Junction Rampur, four situations come to your notice simultaneously.",
    teamSize: 8,
    startTime: "15:30 hrs",
    rendezvousDeadline: "18:00 hrs at Shantipur",
    mapNodes: [
      { id: "base", label: "Camp Base", x: 70, y: 210, kind: "base" },
      { id: "rampur", label: "Rampur Jn (You)", x: 200, y: 150, kind: "road" },
      { id: "river", label: "Damaged Bridge", x: 340, y: 95, kind: "hazard" },
      { id: "harbour", label: "Fishing Jetty", x: 210, y: 250, kind: "hazard" },
      { id: "clinic", label: "PHC Clinic", x: 330, y: 225, kind: "town" },
      { id: "shantipur", label: "Shantipur HQ", x: 500, y: 150, kind: "town" },
    ],
    mapEdges: [
      { from: "rampur", to: "river", distanceKm: 8, note: "Metal road · School bus approaching at 16:05" },
      { from: "rampur", to: "harbour", distanceKm: 6, note: "Mud track · Jeep speed 25 km/h" },
      { from: "harbour", to: "clinic", distanceKm: 5, note: "Coastal road" },
      { from: "rampur", to: "clinic", distanceKm: 9, note: "Highway · 45 km/h" },
      { from: "clinic", to: "shantipur", distanceKm: 12, note: "Highway" },
      { from: "river", to: "shantipur", distanceKm: 10, note: "Diversion via culvert" },
    ],
    problems: [
      {
        id: "p1",
        title: "Stranded Boat & Injured Fisherman",
        urgency: "Boat capsizing near jetty; 1 fisherman bleeding heavily",
        location: "Fishing Jetty (6 km south)",
      },
      {
        id: "p2",
        title: "Weakened Bridge Before School Bus",
        urgency: "Bridge abutment cracked; 40-student bus due at 16:05 hrs",
        location: "Damaged Bridge (8 km north-east)",
      },
      {
        id: "p3",
        title: "PHC Generator Diesel Shortage",
        urgency: "Vaccine cold-chain & emergency ward need 40L diesel by 16:45",
        location: "PHC Clinic (9 km east)",
      },
      {
        id: "p4",
        title: "Lost Elder Pilgrim Near Rampur",
        urgency: "Disoriented elder near Rampur market needs help reaching Shantipur",
        location: "Rampur Junction (0 km)",
      },
    ],
    availableResources: [
      "1 Mini-Jeep (capacity 6, 45–50 km/h on highway)",
      "2 Bicycles borrowed from Rampur Tea Stall (15 km/h)",
      "Mobile network available at Rampur & PHC",
      "First-aid kit + 2 torches + 20m nylon rope in jeep",
    ],
    idealApproach: [
      "Priority 1 (Immediate Life & Mass Safety): Send 2 cadets immediately on the 2 bicycles (15 km/h → 8 km in 32 min, reaching 16:02) OR use Jeep first drop/call police to halt the School Bus before Damaged Bridge (16:05 deadline). Calling Police/Traffic post at Shantipur + sending 2 cadets guarantees bus safety.",
      "Priority 2 (Medical Emergency): Take 4 cadets in Jeep with First-Aid + Rope to Fishing Jetty (6 km in ~14 min → 15:44), rescue & stabilize fisherman, evacuate him to PHC Clinic (5 km → 16:15).",
      "Priority 3 (PHC Diesel + Elder): While 1 cadet stays at Rampur Tea Stall to assist the Elder Pilgrim and pick up fuel voucher/arrange local fuel drum, Jeep refuels 40L diesel from Rampur/Shantipur highway pump en route to PHC before 16:45.",
      "Regrouping: All 8 cadets + Elder reunite via Shantipur highway by 17:40 hrs (20 mins buffer before 18:00 deadline).",
    ],
  },
  {
    id: "gpe-mountain",
    title: "Hill Highway Landslide & Convoy Triage",
    briefing:
      "You are 8 university mountaineers in a tempo traveller at 09:00 hrs near Pine Ridge Checkpost. A sudden cloudburst triggers four concurrent incidents along the valley road. Must reach Base Hostel by 12:00 hrs.",
    teamSize: 8,
    startTime: "09:00 hrs",
    rendezvousDeadline: "12:00 hrs at Base Hostel",
    mapNodes: [
      { id: "ridge", label: "Pine Ridge (You)", x: 80, y: 150, kind: "base" },
      { id: "slide", label: "Landslide Point", x: 240, y: 90, kind: "hazard" },
      { id: "forest", label: "Forest Watchtower", x: 240, y: 220, kind: "hazard" },
      { id: "village", label: "Kailash Village", x: 400, y: 160, kind: "town" },
      { id: "hostel", label: "Base Hostel", x: 520, y: 150, kind: "town" },
    ],
    mapEdges: [
      { from: "ridge", to: "slide", distanceKm: 5, note: "Uphill road · Ambulance stuck behind rubble" },
      { from: "ridge", to: "forest", distanceKm: 4, note: "Bridle path (foot only, 5 km/h)" },
      { from: "slide", to: "village", distanceKm: 6, note: "Clear beyond rubble" },
      { from: "village", to: "hostel", distanceKm: 7, note: "Main valley road" },
    ],
    problems: [
      {
        id: "m1",
        title: "Ambulance Blocked by Boulder Slide",
        urgency: "Critical cardiac patient inside ambulance heading to Village Hospital",
        location: "Landslide Point (5 km)",
      },
      {
        id: "m2",
        title: "Smouldering Electrical Short at Watchtower",
        urgency: "Sparks near dry pine storage; guard trapped on sprained ankle",
        location: "Forest Watchtower (4 km foot trail)",
      },
      {
        id: "m3",
        title: "Damaged Water Pipe Contaminating Tank",
        urgency: "Muddy runoff entering Kailash Village drinking tank",
        location: "Kailash Village (11 km)",
      },
      {
        id: "m4",
        title: "Stranded Cyclist with Flat Tyre",
        urgency: "Needs pump/transport to Base Hostel",
        location: "Pine Ridge (0 km)",
      },
    ],
    availableResources: [
      "1 Tempo Traveller (seats 10, 35 km/h on hill roads) + Shovel & Tow Rope",
      "Checkpost VHF wireless / landline phone",
      "First-aid box & dry sand buckets at Checkpost",
    ],
    idealApproach: [
      "Priority 1 (Cardiac Patient + Watchtower): Alert Forest HQ & PWD via Checkpost VHF immediately. Send 3 cadets on foot (5 km/h → 48 min) with first-aid + sand/extinguisher to Forest Watchtower.",
      "Priority 2 (Ambulance Rescue): Drive remaining 5 cadets in Tempo Traveller (with shovel & tow rope) 5 km to Landslide Point (reach 09:10). Either clear boulders in 20 mins or safely transfer patient into a vehicle waiting beyond slide / coordinate PWD JCB.",
      "Priority 3 (Water Tank & Cyclist): Pick up stranded cyclist (load cycle on roof rack), proceed to Kailash Village to shut inflow valve & alert Panchayat, then collect Watchtower team at ridge exit and reach Base Hostel by 11:45 hrs.",
    ],
  },
];

export const LECTURETTE_DECK = [
  "India's Blue Economy & Maritime Security in the IOR",
  "Role of Youth & NCC in Disaster Management",
  "Artificial Intelligence: Strategic Opportunity vs. Ethical Risks",
  "Women in Combat & Leadership Roles in Armed Forces",
  "Climate Change & High-Altitude Border Infrastructure",
  "Cyber Warfare & Securing Critical National Infrastructure",
  "Failure as a Stepping Stone to Leadership",
  "Space Diplomacy & Defence Space Agency",
];

export interface CommandTaskScenario {
  id: string;
  title: string;
  situation: string;
  gapWidthFt: number;
  colourRules: string;
  twistEvent: string;
  resources: Array<{ id: string; name: string; spec: string }>;
  subordinates: Array<{ id: string; chestNo: string; trait: string }>;
  idealPlanSummary: string;
}

export const COMMAND_TASK_SCENARIOS: CommandTaskScenario[] = [
  {
    id: "ct-1",
    title: "The Bomb-Crater Canal Crossing",
    situation:
      "You must move your 2 subordinates and a 15 kg ammunition box across an 8 ft Red out-of-bounds canal. One small Blue intermediate pillar sits 4.5 ft from the Start Platform (Blue = humans only, helping material may NOT rest on Blue!).",
    gapWidthFt: 8,
    colourRules:
      "Start & Finish = White (all allowed). Canal = Red (nothing allowed). Intermediate Pillar = Blue (only feet allowed; plank/balli cannot touch Blue).",
    twistEvent:
      "MID-TASK TWIST: The GTO suddenly declares the Blue Intermediate Pillar 'bombed/destroyed' and turns it RED!",
    resources: [
      { id: "plank-6", name: "6 ft Wooden Plank", spec: "Rigid, supports 2 people" },
      { id: "balli-7", name: "7 ft Bamboo Balli", spec: "Strong lever/cantilever pole" },
      { id: "rope-12", name: "12 ft Rope", spec: "Lashing & fulcrum tying" },
      { id: "drum-1", name: "Empty Steel Drum", spec: "Heavy base/anchor on White" },
    ],
    subordinates: [
      { id: "s1", chestNo: "Chest 04 (Calm & Strong)", trait: "Great anchor counterweight" },
      { id: "s2", chestNo: "Chest 09 (Agile & Light)", trait: "Quick forward scout" },
    ],
    idealPlanSummary:
      "With Blue pillar turned RED, avoid touching it completely: place the Empty Steel Drum on the White Start edge as a fulcrum/anchor, tie the 7 ft Balli as an angled cantilever anchored by Chest 04's body weight on the Start platform, lay the 6 ft Plank across the supported span, send Chest 09 with load first, then transfer anchor from the far White side to retrieve material.",
  },
  {
    id: "ct-2",
    title: "High-Hook Ravine & Hanging Tyre",
    situation:
      "Cross a 7 ft Red ravine using an overhead hanging tyre suspended 4 ft above the gap. Helping material cannot touch the Red floor.",
    gapWidthFt: 7,
    colourRules:
      "Start & Finish = White. Floor = Red. Hanging Tyre = White (load & material may hook onto it).",
    twistEvent:
      "MID-TASK TWIST: Your longest 7 ft plank is marked unusable ('broken') after the first subordinate crosses!",
    resources: [
      { id: "plank-7", name: "7 ft Plank", spec: "Main bridge" },
      { id: "balli-5", name: "5 ft Balli", spec: "Short pole" },
      { id: "rope-15", name: "15 ft Rope", spec: "Sling / pulley tie" },
      { id: "load", name: "12 kg Medical Crate", spec: "Must cross safely" },
    ],
    subordinates: [
      { id: "s1", chestNo: "Chest 02 (Tall)", trait: "Can reach overhead tyre easily" },
      { id: "s2", chestNo: "Chest 06 (Methodical)", trait: "Good knot & safety discipline" },
    ],
    idealPlanSummary:
      "Use the 7 ft Plank bridged onto the Start edge + Hanging Tyre loop first so Chest 02 crosses cleanly. When the 7 ft Plank is declared broken, pass the 15 ft Rope to Chest 02 on the Finish platform, tie the 5 ft Balli + Medical Crate securely through the Hanging Tyre as a controlled pendulum sling, then swing/pull across without touching Red.",
  },
];

export const INDIVIDUAL_OBSTACLES_LIST = [
  { num: 1, name: "Single Jump", points: 1, category: "Agility", guidance: "Sprint approach, single-foot take-off over 4 ft ditch, land softly on balls of feet." },
  { num: 2, name: "Balancing Beam", points: 2, category: "Balance", guidance: "Keep gaze fixed at the far end of the beam—never look down at your boots; arms slightly out for poise." },
  { num: 3, name: "Screen Jump", points: 3, category: "Courage", guidance: "Clear the vertical wooden screen with tucked knees and controlled two-foot sand landing." },
  { num: 4, name: "Burma Bridge", points: 4, category: "Height & Poise", guidance: "Slide hands steadily along upper guide ropes while taking deliberate side-steps on the foot cable." },
  { num: 5, name: "Tarzan Swing", points: 5, category: "Upper Body & Courage", guidance: "Grip high on the rope with locked core, swing cleanly off the elevated platform, release at apex." },
  { num: 6, name: "Double Ditch", points: 6, category: "Momentum", guidance: "Use a pendulum swing rope across two sequential ditches—build clean momentum before take-off." },
  { num: 7, name: "Commando Walk", points: 7, category: "Height & Balance", guidance: "Climb ladder calmly, walk the elevated narrow plank steadily without rushing." },
  { num: 8, name: "Tiger Leap", points: 8, category: "Courage", guidance: "Leap from elevated platform onto vertical rope, clasp securely with hands & calves, slide down controlled (never free-drop!)." },
  { num: 9, name: "Vertical Rope Climb", points: 9, category: "Strength", guidance: "Use the J-lock / S-wrap foot lock so legs carry 70% of body weight rather than burning forearms." },
  { num: 10, name: "Monkey Crawl / High Wall", points: 10, category: "Endurance", guidance: "Alternate crisp arm-leg pulls along the horizontal rope and dismount smoothly at the mark." },
];
