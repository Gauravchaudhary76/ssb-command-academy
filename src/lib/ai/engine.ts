import { getDb } from "@/lib/db";
import { decryptSecret } from "@/lib/crypto";
import {
  AIProviderType,
  DifficultyLevel,
  EntryType,
  InterviewEvaluation,
  InterviewTurn,
  PIQProfile,
} from "@/types/ssb";

export interface ResolvedAIConfig {
  provider: AIProviderType;
  model: string;
  apiKey: string | null;
  voiceEnabled: boolean;
  webcamEnabled: boolean;
}

export function getUserAIConfig(userId: string): ResolvedAIConfig {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM ai_settings WHERE user_id = ?")
    .get(userId) as Record<string, unknown> | undefined;

  const provider =
    ((row?.provider as AIProviderType) ||
      (process.env.AI_DEFAULT_PROVIDER as AIProviderType) ||
      "local");

  const storedKey = decryptSecret(row?.encrypted_api_key as string | null);
  const envKey =
    provider === "gemini"
      ? process.env.GEMINI_API_KEY || null
      : provider === "openai"
      ? process.env.OPENAI_API_KEY || null
      : provider === "anthropic"
      ? process.env.ANTHROPIC_API_KEY || null
      : null;

  return {
    provider,
    model: String(row?.model || defaultModelForProvider(provider)),
    apiKey: storedKey || envKey,
    voiceEnabled: row ? Boolean(row.voice_enabled) : true,
    webcamEnabled: row ? Boolean(row.webcam_enabled) : false,
  };
}

export function defaultModelForProvider(provider: AIProviderType): string {
  switch (provider) {
    case "gemini":
      return "gemini-2.5-flash";
    case "openai":
      return "gpt-4o-mini";
    case "anthropic":
      return "claude-sonnet-4-20250514";
    default:
      return "adaptive-io-v2";
  }
}

export async function callExternalLLMJson<T>(
  config: ResolvedAIConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<T | null> {
  if (!config.apiKey || config.provider === "local") return null;

  try {
    if (config.provider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        config.model
      )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.6,
          },
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text ? (JSON.parse(text) as T) : null;
    }

    if (config.provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          response_format: { type: "json_object" },
          temperature: 0.6,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      return text ? (JSON.parse(text) as T) : null;
    }

    if (config.provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": config.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: 1200,
          system: `${systemPrompt} Respond ONLY with valid JSON.`,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.content?.[0]?.text;
      if (!text) return null;
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return jsonMatch ? (JSON.parse(jsonMatch[0]) as T) : null;
    }
  } catch {
    return null;
  }
  return null;
}

export interface GeneratedPIQQuestion {
  category: string;
  question: string;
  intent: string;
}

export async function generatePIQQuestions(
  userId: string,
  piq: PIQProfile
): Promise<GeneratedPIQQuestion[]> {
  const config = getUserAIConfig(userId);
  const aiResult = await callExternalLLMJson<{ questions: GeneratedPIQQuestion[] }>(
    config,
    "You are a senior SSB Interviewing Officer. Generate practical, specific interview questions directly anchored on the candidate's Personal Information Questionnaire (PIQ). Return JSON { questions: [{ category, question, intent }] }.",
    `Candidate PIQ:\n${JSON.stringify(piq)}`
  );
  if (aiResult?.questions?.length) {
    return aiResult.questions;
  }

  // Adaptive PIQ-grounded local generator
  const location = piq.stateDistrict || "your home district";
  const latestEdu = piq.education?.[piq.education.length - 1];
  const degree = latestEdu?.level || "your current qualification";
  const inst = latestEdu?.institution || "your institution";
  const father = piq.fatherOccupation || "your father's profession";
  const hobby = piq.hobbies || "your stated hobbies";
  const sport = piq.sports || "physical games";
  const leadership = piq.leadershipRoles || "team initiatives";
  const weakness = piq.weaknesses || "areas you want to improve";

  return [
    {
      category: "Hometown & Family",
      question: `Tell me about ${location}—what are two socio-economic challenges in your district and how does your family background (${father}) shape your worldview?`,
      intent: "Tests local awareness, grounded family values, and observation.",
    },
    {
      category: "Academic Trajectory",
      question: `In ${degree} at ${inst}, which subject challenged you most and how did your marks compare with your expectations?`,
      intent: "Checks intellectual honesty, academic grip, and accountability.",
    },
    {
      category: "Hobbies & Depth",
      question: `You listed '${hobby}'. Ask yourself what separates a casual participant from someone who genuinely pursues it—prove your depth with recent specifics.`,
      intent: "Separates genuine hobbies from resume padding.",
    },
    {
      category: "Sports & Resilience",
      question: `In ${sport}, describe a match or training phase where your team fell behind. What exact decision did you take?`,
      intent: "Probes sportsmanship, stamina, and composure under setback.",
    },
    {
      category: "Leadership & Friction",
      question: `Regarding '${leadership}', tell me about a peer who resisted your plan. How did you bring them on board without pulling rank?`,
      intent: "Evaluates persuasion, emotional maturity, and collaborative leadership.",
    },
    {
      category: "Self-Awareness",
      question: `You noted '${weakness}' as a weakness. Give me a concrete recent incident where it affected your output and what measurable habit you changed.`,
      intent: "Detects scripted 'perfectionist' answers vs. real self-reflection.",
    },
    {
      category: "NCC / Extracurricular",
      question: `${
        piq.nccExperience
          ? `With your background in '${piq.nccExperience}', what leadership mistake did you see or make during camp?`
          : "Without formal NCC experience, how have you tested yourself in outdoor group endurance or social service?"
      }`,
      intent: "Checks real field exposure and adaptability.",
    },
    {
      category: "Service Motivation",
      question: `Why Armed Forces specifically rather than civil services, corporate engineering, or research—and what if you are not selected in this attempt?`,
      intent: "Tests clarity of motivation and Plan B maturity.",
    },
    {
      category: "Situational Probe",
      question:
        "Suppose you are posted to a remote forward location and two subordinates have a personal conflict affecting patrol readiness. What are your immediate steps?",
      intent: "Evaluates fairness, man-management, and practical judgment.",
    },
  ];
}

export async function generateNextInterviewTurn(params: {
  userId: string;
  piq: PIQProfile;
  entryType: EntryType;
  difficulty?: DifficultyLevel;
  targetDurationMin?: number;
  transcript: InterviewTurn[];
  elapsedSec: number;
}): Promise<{
  question: string;
  topic: string;
  followUpReason: string;
  shouldConclude: boolean;
}> {
  const {
    userId,
    piq,
    entryType,
    difficulty = "Intermediate",
    targetDurationMin = 30,
    transcript,
    elapsedSec,
  } = params;
  const config = getUserAIConfig(userId);
  const candidateTurns = transcript.filter((t) => t.role === "candidate");
  const targetTurns = targetDurationMin >= 45 ? 12 : targetDurationMin >= 30 ? 9 : 6;

  const aiNext = await callExternalLLMJson<{
    question: string;
    topic: string;
    followUpReason: string;
    shouldConclude: boolean;
  }>(
    config,
    `You are an experienced Indian Armed Forces SSB Interviewing Officer (IO) conducting a ${difficulty}-level ${targetDurationMin}-minute ${entryType} Personal Interview.
Rules:
- Be calm, observant, polite, and probing—never robotic or generic.
- Difficulty tuning: Beginner = clear single-topic probes + encouraging follow-ups; Intermediate = PIQ rapid-fire + concrete example checks + situational dilemma; Advanced = sharp multi-part rapid-fire, stress-testing cross-questions on contradictions, unexpected lateral pivots, and deep defence/geopolitical probes.
- Read the candidate's latest answer closely: if it is vague, overly rehearsed, lacks specific examples, or conflicts with their PIQ, ask a sharp natural follow-up referencing their exact words.
- Cover family, education, friends, hobbies, achievements, failures, leadership, defence knowledge, current affairs, and situational questions.
- Conclude naturally after ~${targetTurns} candidate answers or >= ${targetDurationMin * 60} seconds unless a critical follow-up remains.
- Return JSON: { "question": string, "topic": string, "followUpReason": string, "shouldConclude": boolean }.`,
    JSON.stringify({
      entryType,
      difficulty,
      targetDurationMin,
      elapsedSec,
      turnCount: candidateTurns.length,
      piq,
      recentTranscript: transcript.slice(-8),
    })
  );

  if (aiNext?.question) {
    return aiNext;
  }

  // Adaptive local IO engine (deeply analyzes latest answer & PIQ)
  const name = piq.fullName?.split(" ")[0] || "Candidate";
  const lastCandidate = candidateTurns[candidateTurns.length - 1]?.text.trim() || "";
  const turnIdx = candidateTurns.length;

  if (turnIdx === 0) {
    const city = piq.stateDistrict || "your hometown";
    const latestEdu = piq.education?.[piq.education.length - 1]?.level || "your graduation";
    const opening =
      difficulty === "Beginner"
        ? `Welcome, ${name}. Make yourself comfortable. To begin, tell me briefly about ${city}, your studies up to ${latestEdu}, and what your normal day looks like right now.`
        : difficulty === "Advanced"
        ? `Good morning, ${name}. Let's start directly—walk me through ${city} (two socio-economic challenges there), your complete academic trajectory from 10th to ${latestEdu} including any dips, your favourite and toughest subjects, who your closest friends are and why, and your exact hour-by-hour weekday routine.`
        : `Welcome, ${name}. Take a seat comfortably. Let us start with a quick overview—tell me about ${city}, your educational journey up to ${latestEdu}, your favourite subjects and the one you disliked most, and how you spend an average weekday right now.`;
    return {
      question: opening,
      topic: `PIQ Opening (${difficulty})`,
      followUpReason: `Tailored ${difficulty} IO opening sequence anchored on your PIQ.`,
      shouldConclude: false,
    };
  }

  const wordCount = lastCandidate.split(/\s+/).filter(Boolean).length;
  const hasSpecificExample =
    /\b(20\d\d|\d+%|cgpa|captain|led|organized|failed|resolved|when|during|team|camp|match|project)\b/i.test(
      lastCandidate
    );
  const soundsScripted =
    /\b(perfectionist|workaholic|no weakness|always positive|100% dedicated|passion for nation since childhood)\b/i.test(
      lastCandidate
    );

  // Extract a concrete keyword/phrase from candidate's last answer to make follow-up genuinely adaptive
  const quotedSnippet = extractMeaningfulPhrase(lastCandidate);

  if (soundsScripted && turnIdx < 8) {
    return {
      question: `Pause for a second, ${name}. You mentioned "${quotedSnippet}"—honestly, that sounds a bit rehearsed from a coaching handout. Give me one unfiltered real-life instance where you made an actual mistake or lost your cool, and what it cost you.`,
      topic: "Authenticity & Self-Awareness Probe",
      followUpReason: "Detected potentially rehearsed phrasing; probing for genuine self-reflection.",
      shouldConclude: false,
    };
  }

  if (wordCount < 22 && turnIdx < 8) {
    return {
      question: `That was quite brief—you said "${quotedSnippet}". Walk me through the exact sequence: what was your specific role, who else was involved, and what measurable outcome happened at the end?`,
      topic: "Depth & Specifics Follow-Up",
      followUpReason: "Previous response was brief (<22 words); requesting concrete action details.",
      shouldConclude: false,
    };
  }

  if (!hasSpecificExample && turnIdx % 2 === 1 && turnIdx < 8) {
    return {
      question: `You touched upon "${quotedSnippet}", which is a broad statement. Anchor that for me with one concrete incident from your college, sports field, or family life—dates, people, and your exact action.`,
      topic: "Evidence & Example Probe",
      followUpReason: "Candidate stated a trait or claim without a concrete supporting example.",
      shouldConclude: false,
    };
  }

  // Progress through structured IO arcs while echoing previous context
  if (turnIdx === 2) {
    return {
      question: `Understood regarding "${quotedSnippet}". Moving to your family and social circle: who in your family do you confide in when you face a major setback, and what is one criticism your closest friends consistently make about you?`,
      topic: "Family & Friends Dynamics",
      followUpReason: "Probing interpersonal openness, family bonding, and peer feedback.",
      shouldConclude: false,
    };
  }

  if (turnIdx === 3) {
    const hobby = piq.hobbies || "your extracurricular interests";
    return {
      question: `Let's examine your interests—specifically '${hobby}'. If I asked you to brief a junior batch on one technical or strategic detail from this interest for two minutes right now, what key insight would you teach them?`,
      topic: "Hobbies & Intellectual Curiosity",
      followUpReason: "Verifying genuine depth in PIQ-declared hobbies.",
      shouldConclude: false,
    };
  }

  if (turnIdx === 4) {
    return {
      question: `Here is an unexpected question, ${name}: Imagine your ${entryType} SSB batchmates suddenly elect someone else—not you—as spokesperson for a group task you actually designed. How do you react in the next 60 seconds, and why?`,
      topic: "Unexpected Ego & Team Check",
      followUpReason: "Tests emotional regulation, team-first mindset, and maturity under ego friction.",
      shouldConclude: false,
    };
  }

  if (turnIdx === 5) {
    return {
      question: `Good. Let's check your situational judgment: You are commanding a small 12-person logistics convoy in a hilly district during heavy fog. A civilian bus ahead skids off the road shoulder, while your convoy has an urgent medical supply deadline 18 km away. Walk me through your exact priorities and delegation.`,
      topic: "Situational Decision Making",
      followUpReason: "Evaluates triage, resource splitting, and practical crisis leadership.",
      shouldConclude: false,
    };
  }

  if (turnIdx === 6) {
    return {
      question: `Shifting to ${entryType} & Defence Awareness: Why are Integrated Theatre Commands being pursued in India, and name the operational headquarters of at least two Commands relevant to the service you are applying for.`,
      topic: "Defence Knowledge & Geopolitics",
      followUpReason: "Checks genuine motivation and awareness of Armed Forces structure.",
      shouldConclude: false,
    };
  }

  if (turnIdx === 7) {
    return {
      question: `Earlier you spoke about "${quotedSnippet}". Compare that with your PIQ statement on why you want to join the Armed Forces ('${
        piq.whyArmedForces?.slice(0, 70) || "serving as an officer"
      }'). If you do NOT get recommended in this attempt, what is your concrete 12-month Plan B?`,
      topic: "Consistency & Resilience Check",
      followUpReason: "Cross-checking motivation consistency and realistic career planning.",
      shouldConclude: false,
    };
  }

  if (turnIdx >= targetTurns) {
    return {
      question: `Thank you, ${name}. Before we wrap up this ${targetDurationMin}-minute ${difficulty.toLowerCase()} interview, is there any important achievement, challenge, or question you wanted to share that we did not cover today?`,
      topic: "Closing Reflection",
      followUpReason: "Final IO closing question allowing candidate self-advocacy.",
      shouldConclude: true,
    };
  }

  return {
    question:
      difficulty === "Advanced"
        ? `Let's pressure-test "${quotedSnippet}" one step further: what would your strongest critic or a dissenting teammate say was the biggest flaw in your approach during that phase?`
        : `Thank you, ${name}. Share one personal failure or tough setback from the last two years that changed how you make decisions today.`,
    topic: "Failures, Growth & Reflection",
    followUpReason: "Probing resilience, accountability, and genuine self-awareness.",
    shouldConclude: turnIdx >= targetTurns - 1 || elapsedSec >= targetDurationMin * 60,
  };
}

function extractMeaningfulPhrase(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "your previous point";
  const words = cleaned.split(" ").filter((w) => w.length > 2);
  return words.slice(0, Math.min(7, words.length)).join(" ");
}

export async function evaluateInterviewSession(params: {
  userId: string;
  piq: PIQProfile;
  entryType: EntryType;
  transcript: InterviewTurn[];
  durationSec: number;
}): Promise<InterviewEvaluation> {
  const { userId, piq, entryType, transcript, durationSec } = params;
  const config = getUserAIConfig(userId);
  const candidateTurns = transcript.filter((t) => t.role === "candidate");

  const aiEval = await callExternalLLMJson<InterviewEvaluation>(
    config,
    `You are an SSB Interview preparation mentor evaluating a candidate's mock Personal Interview transcript.
CRITICAL: Present feedback strictly as preparation guidance (NEVER claim to predict official SSB selection or issue an official assessment).
Evaluate on 0-100 scale across: communicationSkills, clarityOfAnswers, confidenceInDelivery, logicalThinking, selfAwareness, answerRelevance, specificExamples, consistencyAcrossAnswers.
Also return overallReadinessNote, strengths[], areasForImprovement[], personalizedRecommendations[], contradictionFlags[], and disclaimer.`,
    JSON.stringify({ entryType, durationSec, piq, transcript })
  );

  if (aiEval && typeof aiEval.communicationSkills === "number") {
    return {
      ...aiEval,
      disclaimer:
        "Preparation guidance only — generated to support practice reflection, not an official SSB assessment or recommendation prediction.",
    };
  }

  // Deterministic, evidence-grounded heuristic evaluation from actual transcript text
  const allText = candidateTurns.map((t) => t.text).join(" ");
  const avgWords =
    candidateTurns.length > 0
      ? candidateTurns.reduce((s, t) => s + t.text.split(/\s+/).filter(Boolean).length, 0) /
        candidateTurns.length
      : 0;

  const fillerMatches = (allText.match(/\b(umm|uhh|like|basically|actually|you know)\b/gi) || [])
    .length;
  const exampleMatches = (
    allText.match(/\b(20\d\d|%|cgpa|led|organized|resolved|coordinated|camp|team|project|when)\b/gi) ||
    []
  ).length;
  const structuredMarkers = (
    allText.match(/\b(first|second|because|therefore|however|meanwhile|finally|priority)\b/gi) ||
    []
  ).length;

  const clamp = (n: number) => Math.max(48, Math.min(94, Math.round(n)));

  const communicationSkills = clamp(68 + Math.min(18, avgWords * 0.35) - fillerMatches * 2.5);
  const clarityOfAnswers = clamp(66 + Math.min(16, structuredMarkers * 3) + (avgWords >= 28 && avgWords <= 110 ? 8 : 2));
  const confidenceInDelivery = clamp(67 + Math.min(15, candidateTurns.length * 2.2) - fillerMatches * 2);
  const logicalThinking = clamp(65 + Math.min(20, structuredMarkers * 3.5));
  const selfAwareness = clamp(
    66 +
      (/\b(mistake|weakness|improved|learned|feedback|adjust)\b/i.test(allText) ? 14 : 4)
  );
  const answerRelevance = clamp(68 + Math.min(16, candidateTurns.length * 2));
  const specificExamples = clamp(58 + Math.min(28, exampleMatches * 4));
  const consistencyAcrossAnswers = clamp(
    72 + (piq.whyArmedForces && allText.length > 120 ? 10 : 3)
  );

  const contradictionFlags: string[] = [];
  if (piq.weaknesses && !/\b(weakness|improve|mistake|worked on)\b/i.test(allText) && candidateTurns.length >= 3) {
    contradictionFlags.push(
      "You didn't directly address your PIQ-listed weakness with a concrete recovery example during the conversation."
    );
  }
  if (exampleMatches < 2 && candidateTurns.length >= 2) {
    contradictionFlags.push(
      "Answers relied more on general traits than verifiable dates, metrics, or named incidents."
    );
  }

  const strengths: string[] = [];
  if (avgWords >= 30) {
    strengths.push(`Substantive response depth (averaging ${Math.round(avgWords)} words per answer).`);
  }
  if (exampleMatches >= 3) {
    strengths.push("Good use of concrete events, metrics, or team examples to back claims.");
  }
  if (fillerMatches <= 1) {
    strengths.push("Clean verbal discipline with minimal filler phrasing.");
  }
  if (strengths.length === 0) {
    strengths.push("Completed the interactive mock under timed conditions with calm responsiveness.");
  }

  const areasForImprovement: string[] = [];
  if (exampleMatches < 3) {
    areasForImprovement.push("Anchor claims with STAR specifics (Situation, Task, your Action, Result).");
  }
  if (fillerMatches > 2) {
    areasForImprovement.push(`Reduce verbal fillers (${fillerMatches} detected); pause silently for 1 second instead.`);
  }
  if (structuredMarkers < 3) {
    areasForImprovement.push("Use clearer signposting ('First... Second... Priority-wise...') for multi-part answers.");
  }
  if (areasForImprovement.length === 0) {
    areasForImprovement.push("Maintain crisp 45–75 second pacing on situational and current-affairs probes.");
  }

  return {
    communicationSkills,
    clarityOfAnswers,
    confidenceInDelivery,
    logicalThinking,
    selfAwareness,
    answerRelevance,
    specificExamples,
    consistencyAcrossAnswers,
    overallReadinessNote: `Completed ${candidateTurns.length} adaptive interview exchanges for ${entryType}. Focus next on sharpening concrete examples and concise rapid-fire recall.`,
    strengths,
    areasForImprovement,
    personalizedRecommendations: [
      "Review your PIQ hobbies and academic gaps so every claim has a 30-second concrete story.",
      "Practice one 3-minute Lecturette and one timed GPE triage drill before your next mock.",
      "Re-run a voice-mode interview focusing on keeping answers between 45 and 75 seconds.",
    ],
    recommendedPracticeQuestions: [
      `Walk me through your exact role and measurable takeaway from '${piq.leadershipRoles || "your biggest team responsibility"}'.`,
      `Name two recent national defence developments and explain how they affect ${entryType} operations.`,
      `Tell me about a failure where you misjudged a situation—what changed in your routine afterward?`,
    ],
    contradictionFlags,
    disclaimer:
      "Preparation guidance only — generated to support practice reflection, not an official SSB assessment or recommendation prediction.",
  };
}

export async function evaluatePPDTSubmission(params: {
  userId: string;
  imageTitle: string;
  action: string;
  story: string;
  narrationTranscript: string;
}) {
  const config = getUserAIConfig(params.userId);
  const ai = await callExternalLLMJson<{
    structureScore: number;
    clarityScore: number;
    relevanceScore: number;
    narrationScore: number;
    summary: string;
    improvements: string[];
  }>(
    config,
    "You are an SSB Stage-I PPDT mentor. Evaluate story structure (past-present-future), clarity, relevance to picture, and narration readiness. Avoid praising melodramatic heroics. Return JSON { structureScore, clarityScore, relevanceScore, narrationScore, summary, improvements }.",
    JSON.stringify(params)
  );
  if (ai?.summary) return ai;

  const words = params.story.trim().split(/\s+/).filter(Boolean).length;
  const hasPastPresentFuture =
    words >= 55 &&
    /\b(noticed|saw|was|had|decided|organized|coordinated|helped|ensured|completed|succeeded|later)\b/i.test(
      params.story
    );
  const hasMelodrama = /\b(single-handedly|miracle|terrorist|gun|superhuman|awarded)\b/i.test(
    params.story
  );
  const narrationWords = params.narrationTranscript.trim().split(/\s+/).filter(Boolean).length;

  return {
    structureScore: hasPastPresentFuture ? 84 : words >= 35 ? 72 : 58,
    clarityScore: Math.min(90, Math.max(60, 62 + Math.min(24, Math.round(words / 4)))),
    relevanceScore: hasMelodrama ? 64 : params.action.trim().length > 8 ? 85 : 70,
    narrationScore: narrationWords >= 25 ? 82 : narrationWords > 0 ? 70 : 62,
    summary: hasMelodrama
      ? "Keep the plot grounded in realistic civic/team problem-solving rather than dramatic action-movie tropes."
      : words < 45
      ? "Your story outline is concise, but needs clearer middle action steps showing how the lead character mobilized resources."
      : "Well-paced realistic PPDT story with clear action and practical resolution. Practice delivering the spoken narration smoothly in 45–55 seconds.",
    improvements: [
      words < 60
        ? "Expand what led to the scene and 2–3 concrete execution steps (aim for 80–110 words)."
        : "Keep sentences crisp so you can narrate smoothly in under 60 seconds.",
      narrationWords < 20
        ? "Record or transcribe your 1-minute spoken narration to build Stage-I GD confidence."
        : "Open narration clearly with character count, age/sex/mood, and main theme.",
    ],
  };
}

export async function evaluatePsychSubmission(params: {
  userId: string;
  testType: "TAT" | "WAT" | "SRT" | "SDT";
  prompt: string;
  responseText: string;
}) {
  const config = getUserAIConfig(params.userId);
  const ai = await callExternalLLMJson<{
    score: number;
    clarity: string;
    realism: string;
    authenticityNote: string;
    suggestion: string;
  }>(
    config,
    "You are an SSB Psychology preparation coach. Never encourage memorized 'officer-like' cliches. Encourage genuine, grounded, practical, socially responsible expression. Return JSON { score, clarity, realism, authenticityNote, suggestion }.",
    JSON.stringify(params)
  );
  if (ai?.suggestion) return ai;

  const text = params.responseText.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const clicheDetected = /\b(an officer always|born leader|never fails|sacrificed life immediately)\b/i.test(
    text
  );

  let score = 74;
  if (params.testType === "WAT") {
    score = words >= 4 && words <= 14 && !clicheDetected ? 84 : words > 0 ? 72 : 50;
  } else if (params.testType === "SRT") {
    score = words >= 10 && !clicheDetected ? 83 : words >= 5 ? 73 : 55;
  } else {
    score = words >= 45 && !clicheDetected ? 84 : words >= 20 ? 74 : 58;
  }

  return {
    score,
    clarity: words >= 8 ? "Clear and readable expression" : "Too brief — add concrete action",
    realism: clicheDetected
      ? "Avoid textbook 'officer' phrasing; express what you would naturally do."
      : "Grounded, natural, and practical response.",
    authenticityNote:
      "Authenticity matters far more than memorized phrases—keep your responses consistent with your real daily habits.",
    suggestion:
      params.testType === "WAT"
        ? "Aim for natural, active-voice thoughts in 5–10 words showing constructive outlook."
        : params.testType === "SRT"
        ? "State your immediate practical action, safety/people priority, and logical closure."
        : "Include genuine context, real human effort, and balanced reflection without exaggeration.",
  };
}
