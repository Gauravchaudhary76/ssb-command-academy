import { callExternalLLMJson, getUserAIConfig } from "./engine";
import { GPEScenario, VIRTUAL_GD_PEERS, CommandTaskScenario } from "@/lib/data/gto-scenarios";
import { GDMessage } from "@/types/ssb";

export async function generateGDGroupResponses(params: {
  userId: string;
  topicTitle: string;
  transcript: GDMessage[];
  candidatePoint: string;
}): Promise<GDMessage[]> {
  const { userId, topicTitle, transcript, candidatePoint } = params;
  const config = getUserAIConfig(userId);

  const aiPeers = await callExternalLLMJson<{
    responses: Array<{ chestNo: string; name: string; stance: string; text: string }>;
  }>(
    config,
    `You are simulating an Indian SSB Group Discussion with 5 diverse candidates:
${VIRTUAL_GD_PEERS.map((p) => `${p.chestNo} ${p.name} (${p.persona}): ${p.style}`).join("\n")}
Generate 2 realistic peer responses to the candidate's latest point on "${topicTitle}".
One peer should engage/disagree constructively with a sharp counter-perspective; another should add a fresh dimension or synthesize. Keep each under 45 words, natural spoken Indian English. Return JSON { responses: [{ chestNo, name, stance, text }] }.`,
    JSON.stringify({ recentTranscript: transcript.slice(-6), candidatePoint })
  );

  if (aiPeers?.responses?.length) {
    return aiPeers.responses.slice(0, 2).map((r, i) => ({
      id: `gd-${Date.now()}-${i}`,
      speaker: r.name,
      chestNo: r.chestNo,
      stance: r.stance,
      role: "ai_peer",
      text: r.text,
      timestamp: new Date().toISOString(),
    }));
  }

  // Contextual dynamic peer simulation referencing candidate's point
  const snippet = candidatePoint.trim().split(/\s+/).slice(0, 6).join(" ");
  const turnSeed = transcript.length;
  const peerA = VIRTUAL_GD_PEERS[(turnSeed + 2) % VIRTUAL_GD_PEERS.length]; // Contrarian / Pragmatist
  const peerB = VIRTUAL_GD_PEERS[(turnSeed + 4) % VIRTUAL_GD_PEERS.length]; // Synthesizer / People

  const replies: GDMessage[] = [
    {
      id: `gd-${Date.now()}-0`,
      speaker: peerA.name,
      chestNo: peerA.chestNo,
      stance: `${peerA.persona} (Counter-View)`,
      role: "ai_peer",
      text: `I hear your point on "${snippet}", Chest No. 1, however let's be practical—execution timelines, budget limits, and ground training readiness often lag behind policy intent. How do we handle that immediate gap without creating risk?`,
      timestamp: new Date().toISOString(),
    },
    {
      id: `gd-${Date.now()}-1`,
      speaker: peerB.name,
      chestNo: peerB.chestNo,
      stance: `${peerB.persona} (Bridge)`,
      role: "ai_peer",
      text: `Adding to both views—if we pair ${peerA.name}'s constraint check with ${snippet}, we can phase the rollout across pilot commands first and measure readiness before full adoption.`,
      timestamp: new Date().toISOString(),
    },
  ];

  return replies;
}

export async function evaluateGDPerformance(params: {
  userId: string;
  topicTitle: string;
  transcript: GDMessage[];
}) {
  const config = getUserAIConfig(params.userId);
  const candidateTurns = params.transcript.filter((m) => m.role === "candidate");

  const ai = await callExternalLLMJson<{
    score: number;
    participationScore: number;
    reasoningScore: number;
    clarityScore: number;
    constructiveScore: number;
    summary: string;
    improvements: string[];
  }>(
    config,
    "Evaluate the candidate's SSB Group Discussion participation. Check participation frequency, logical reasoning, clarity, and whether they built constructively on disagreements without hostility. Note: educational feedback only, not an official SSB OLQ assessment. Return JSON { score, participationScore, reasoningScore, clarityScore, constructiveScore, summary, improvements }.",
    JSON.stringify({ topic: params.topicTitle, transcript: params.transcript })
  );
  if (ai?.summary) return ai;

  const allText = candidateTurns.map((c) => c.text).join(" ");
  const words = allText.split(/\s+/).filter(Boolean).length;
  const ackMatches = (
    allText.match(/\b(agree|building on|adding to|chest|fair point|however|balance|phase|data)\b/gi) ||
    []
  ).length;
  const aggressiveMatches = (
    allText.match(/\b(wrong|nonsense|shut up|stupid|obviously you don't)\b/gi) || []
  ).length;

  const participationScore = Math.min(92, Math.max(55, 58 + candidateTurns.length * 10));
  const reasoningScore = Math.min(92, Math.max(58, 62 + Math.min(24, Math.round(words / 5))));
  const clarityScore = Math.min(90, Math.max(60, 64 + Math.min(20, ackMatches * 5)));
  const constructiveScore = Math.min(
    94,
    Math.max(50, 66 + ackMatches * 6 - aggressiveMatches * 12)
  );
  const score = Math.round(
    (participationScore + reasoningScore + clarityScore + constructiveScore) / 4
  );

  return {
    score,
    participationScore,
    reasoningScore,
    clarityScore,
    constructiveScore,
    summary:
      candidateTurns.length < 2
        ? "Good initial entry, though in a 15-minute SSB GD aim for 3–4 crisp, well-timed interventions."
        : "Balanced group participation addressing counter-perspectives logically without dominating.",
    improvements: [
      ackMatches < 2
        ? "Explicitly acknowledge a teammate's point before pivoting ('Adding to Chest 07's budget point...')."
        : "Keep each intervention crisp (25–35 seconds) with one concrete example or metric.",
      "Invite quieter members briefly when synthesizing the group's direction.",
    ],
  };
}

export async function evaluateGPEScenario(params: {
  userId: string;
  scenario: GPEScenario;
  priorities: string;
  actionPlan: string;
  durationSec: number;
}) {
  const config = getUserAIConfig(params.userId);
  const ai = await callExternalLLMJson<{
    score: number;
    timeManagement: string;
    prioritization: string;
    practicality: string;
    summary: string;
  }>(
    config,
    "Evaluate this SSB Group Planning Exercise (GPE) written plan against the scenario map distances, speeds, and life-safety triage. Return JSON { score, timeManagement, prioritization, practicality, summary }.",
    JSON.stringify({
      title: params.scenario.title,
      problems: params.scenario.problems,
      resources: params.scenario.availableResources,
      priorities: params.priorities,
      actionPlan: params.actionPlan,
    })
  );
  if (ai?.summary) return ai;

  const combined = `${params.priorities} ${params.actionPlan}`.toLowerCase();
  const hasTimeMath = /\b(\d+\s*(min|km|hr|hrs|h|:)|16:|17:|09:|10:|11:|speed|distance)\b/i.test(
    combined
  );
  const hasGrouping = /\b(cadet|group|team|split|pair|send|jeep|bicycle|foot|regroup|reunite)\b/i.test(
    combined
  );
  const hasSafetyPriority = /\b(school bus|bridge|injured|fisherman|cardiac|ambulance|watchtower|first aid|police|call|vhf)\b/i.test(
    combined
  );

  const score = Math.min(
    93,
    Math.max(58, 60 + (hasTimeMath ? 12 : 0) + (hasGrouping ? 10 : 0) + (hasSafetyPriority ? 10 : 0))
  );

  return {
    score,
    timeManagement: hasTimeMath
      ? "Included explicit time/distance checkpoints."
      : "Add explicit travel math (Time = Distance / Speed) and exact ETA timestamps.",
    prioritization: hasSafetyPriority
      ? "Correctly triaged life-safety and time-critical hazards first."
      : "Prioritize mass-casualty / life-threatening hazards ahead of minor errands.",
    practicality: hasGrouping
      ? "Divided manpower sensibly across available vehicles and tools."
      : "Specify exact team split (e.g., 3 cadets to X, 4 in jeep to Y) and final rendezvous time.",
    summary:
      "Compare your written sequence with the Ideal Planning Approach below to check any overlooked communication channels or regrouping times.",
  };
}

export async function evaluateLecturette(params: {
  userId: string;
  topic: string;
  transcript: string;
  durationSec: number;
}) {
  const config = getUserAIConfig(params.userId);
  const ai = await callExternalLLMJson<{
    score: number;
    content: string;
    structure: string;
    fluency: string;
    deliveryTip: string;
  }>(
    config,
    "Evaluate an SSB 3-minute Lecturette speech on content, structure (Hook -> 3 Pillars -> Way Forward), fluency, and delivery. Return JSON { score, content, structure, fluency, deliveryTip }.",
    JSON.stringify(params)
  );
  if (ai?.deliveryTip) return ai;

  const words = params.transcript.trim().split(/\s+/).filter(Boolean).length;
  const fillers = (params.transcript.match(/\b(umm|uhh|like|basically|actually)\b/gi) || []).length;
  const hasStructure = /\b(first|second|third|moreover|conclusion|way forward|india|challenge)\b/i.test(
    params.transcript
  );
  const score = Math.min(
    92,
    Math.max(58, 62 + Math.min(18, Math.round(words / 7)) + (hasStructure ? 8 : 0) - fillers * 2)
  );

  return {
    score,
    content:
      words >= 75
        ? `Substantive coverage (${words} words captured).`
        : "Expand with 2 concrete facts or current examples to comfortably fill 2.5–3 minutes.",
    structure: hasStructure
      ? "Clear logical flow from context to pillars and conclusion."
      : "Signpost clearly: Introduction (30s) → 3 Pillars (100s) → Way Forward (30s).",
    fluency:
      fillers <= 1
        ? "Clean fluency with minimal verbal fillers."
        : `Detected ${fillers} filler words; pause silently between main points.`,
    deliveryTip:
      params.durationSec < 120
        ? "Target 150–175 seconds so you finish smoothly right after the 2:30 warning bell."
        : "Good time pacing! Maintain steady eye contact across the whole semicircular group.",
  };
}

export async function evaluateCommandTask(params: {
  userId: string;
  scenario: CommandTaskScenario;
  selectedResources: string[];
  subordinatePlan: string;
  twistResponse: string;
}) {
  const config = getUserAIConfig(params.userId);
  const ai = await callExternalLLMJson<{
    score: number;
    planning: string;
    resourceUtilization: string;
    adaptability: string;
    summary: string;
  }>(
    config,
    "Evaluate an SSB Command Task simulation where the candidate selects helping materials, assigns subordinates, and adapts to a mid-task GTO twist. Return JSON { score, planning, resourceUtilization, adaptability, summary }.",
    JSON.stringify({
      title: params.scenario.title,
      rules: params.scenario.colourRules,
      twist: params.scenario.twistEvent,
      selectedResources: params.selectedResources,
      subordinatePlan: params.subordinatePlan,
      twistResponse: params.twistResponse,
    })
  );
  if (ai?.summary) return ai;

  const resourceOk = params.selectedResources.length >= 2;
  const mentionsSubordinates = /\b(chest|04|09|02|06|anchor|hold|cross|tie|brief|weight)\b/i.test(
    params.subordinatePlan
  );
  const handlesTwist = params.twistResponse.trim().length >= 20;

  const score = Math.min(
    94,
    Math.max(58, 60 + (resourceOk ? 10 : 0) + (mentionsSubordinates ? 12 : 0) + (handlesTwist ? 12 : 0))
  );

  return {
    score,
    planning: mentionsSubordinates
      ? "Clear subordinate briefing and physical anchor delegation."
      : "Explicitly instruct each subordinate by Chest Number rather than working solo.",
    resourceUtilization: resourceOk
      ? `Effective combination of ${params.selectedResources.length} field materials.`
      : "Combine a rigid span (plank/balli) with lashing (rope) or base anchor (drum).",
    adaptability: handlesTwist
      ? "Calm tactical pivot when the GTO introduced the obstacle twist."
      : "Explain step-by-step how you re-route when the GTO blocks your primary support.",
    summary: `Educational Reference: ${params.scenario.idealPlanSummary}`,
  };
}
