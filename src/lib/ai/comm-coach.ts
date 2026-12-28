import { callExternalLLMJson, getUserAIConfig } from "./engine";
import { SpeechAnalysisMetrics } from "@/types/ssb";

const FILLER_REGEX = /\b(um|umm|uh|uhh|ah|like|basically|actually|literally|you know|sort of|kind of|matlab)\b/gi;

const STRONG_VOCAB_BANK = new Set([
  "coordinate",
  "coordinated",
  "prioritize",
  "prioritized",
  "initiative",
  "resilience",
  "accountable",
  "accountability",
  "strategic",
  "resolve",
  "resolved",
  "collaborate",
  "consensus",
  "disciplined",
  "adaptable",
  "pragmatic",
  "execution",
  "mitigate",
  "transparent",
  "delegated",
  "structured",
  "objective",
  "measurable",
]);

export function computeLocalSpeechMetrics(
  transcript: string,
  durationSec: number
): SpeechAnalysisMetrics {
  const cleaned = transcript.trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const effectiveMinutes = Math.max(0.25, durationSec / 60);
  const wpm = Math.round(wordCount / effectiveMinutes);

  const fillerMatches = cleaned.match(FILLER_REGEX) || [];
  const fillerWordsFound = Array.from(
    new Set(fillerMatches.map((w) => w.toLowerCase()))
  );

  const sentences = cleaned
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const avgSentenceLen =
    sentences.length > 0 ? wordCount / sentences.length : wordCount;

  const grammarNotes: string[] = [];
  if (/\bi\b/.test(cleaned) && !/\bI\b/.test(cleaned)) {
    grammarNotes.push("Capitalize standalone pronoun 'I' in written/transcribed notes.");
  }
  if (/\b(\w+)\s+\1\b/i.test(cleaned)) {
    grammarNotes.push("Detected repeated consecutive word—slow down slightly between clauses.");
  }
  if (avgSentenceLen > 28) {
    grammarNotes.push(
      `Long average sentence length (${Math.round(avgSentenceLen)} words); break complex ideas into crisp 12–18 word sentences.`
    );
  }
  if (/\b(was done|were made|was given|is being)\b/i.test(cleaned)) {
    grammarNotes.push(
      "Prefer active ownership verbs ('I led', 'We resolved') over passive voice ('was done')."
    );
  }
  if (grammarNotes.length === 0) {
    grammarNotes.push("Clean sentence structure and direct active phrasing.");
  }

  const normalizedUnique = new Set(
    words.map((w) => w.toLowerCase().replace(/[^a-z]/g, "")).filter((w) => w.length > 2)
  );
  const lexicalDiversity =
    wordCount > 0 ? normalizedUnique.size / Math.max(1, wordCount) : 0;
  const vocabularyHighlights = Array.from(normalizedUnique)
    .filter((w) => STRONG_VOCAB_BANK.has(w) || w.length >= 8)
    .slice(0, 6);

  const vocabularyScore = Math.min(
    94,
    Math.max(55, Math.round(58 + lexicalDiversity * 32 + vocabularyHighlights.length * 3))
  );

  const pacePenalty = wpm > 165 || (wpm < 85 && wordCount > 10) ? 10 : 0;
  const clarityScore = Math.min(
    95,
    Math.max(
      52,
      Math.round(
        76 -
          fillerMatches.length * 4 -
          pacePenalty +
          (avgSentenceLen >= 10 && avgSentenceLen <= 24 ? 10 : 0)
      )
    )
  );

  const pauseConsistency =
    wpm > 165
      ? `Fast pace (${wpm} WPM) — add deliberate 1-second pauses between ideas.`
      : wpm < 90 && wordCount > 10
      ? `Deliberate/slow pace (${wpm} WPM) — build smoother flow between sentences.`
      : `Well-controlled conversational pace (${wpm} WPM; ideal SSB range 115–145 WPM).`;

  const overallScore = Math.round((clarityScore + vocabularyScore) / 2);

  const suggestions: string[] = [];
  if (fillerMatches.length > 0) {
    suggestions.push(
      `Replace filler phrases (${fillerWordsFound.join(", ")}) with a silent breath.`
    );
  }
  if (wordCount < 35) {
    suggestions.push("Develop a complete 3-part point: Context → Action/Example → Takeaway.");
  }
  if (vocabularyHighlights.length < 2) {
    suggestions.push(
      "Use precise action verbs ('prioritized', 'coordinated', 'mitigated') rather than generic words ('did', 'good', 'thing')."
    );
  }
  if (suggestions.length === 0) {
    suggestions.push("Strong clarity and pacing. Maintain steady vocal projection and eye contact.");
  }

  return {
    wordCount,
    wpm,
    fillerCount: fillerMatches.length,
    fillerWordsFound,
    clarityScore,
    grammarNotes,
    vocabularyScore,
    vocabularyHighlights,
    pauseConsistency,
    overallScore,
    suggestions,
  };
}

export async function analyzeSpeechAndEvaluate(params: {
  userId: string;
  mode: string;
  prompt: string;
  transcript: string;
  durationSec: number;
}): Promise<SpeechAnalysisMetrics> {
  const local = computeLocalSpeechMetrics(params.transcript, params.durationSec);
  const config = getUserAIConfig(params.userId);

  const ai = await callExternalLLMJson<{
    grammarNotes?: string[];
    suggestions?: string[];
    vocabularyHighlights?: string[];
    clarityScore?: number;
    vocabularyScore?: number;
  }>(
    config,
    "You are an AI Communication Coach for defence officer aspirants. Analyze the candidate's spoken transcript for grammar, sentence clarity, filler usage, natural conversational tone (discourage rote memorization), and stronger vocabulary alternatives. Return JSON { clarityScore, vocabularyScore, grammarNotes[], vocabularyHighlights[], suggestions[] }.",
    JSON.stringify({
      mode: params.mode,
      prompt: params.prompt,
      transcript: params.transcript,
      computedMetrics: { wpm: local.wpm, fillerCount: local.fillerCount },
    })
  );

  if (!ai) return local;

  const clarityScore =
    typeof ai.clarityScore === "number" ? ai.clarityScore : local.clarityScore;
  const vocabularyScore =
    typeof ai.vocabularyScore === "number" ? ai.vocabularyScore : local.vocabularyScore;

  return {
    ...local,
    clarityScore,
    vocabularyScore,
    overallScore: Math.round((clarityScore + vocabularyScore) / 2),
    grammarNotes: ai.grammarNotes?.length ? ai.grammarNotes : local.grammarNotes,
    vocabularyHighlights: ai.vocabularyHighlights?.length
      ? ai.vocabularyHighlights
      : local.vocabularyHighlights,
    suggestions: ai.suggestions?.length ? ai.suggestions : local.suggestions,
  };
}
