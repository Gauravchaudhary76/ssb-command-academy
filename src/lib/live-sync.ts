import crypto from "node:crypto";
import { getDb } from "./db";
import { safeParseJson } from "./auth";
import { callExternalLLMJson, getUserAIConfig } from "./ai/engine";
import {
  DEFENCE_BRIEFINGS,
  DEFENCE_QUIZZES,
  DefenceBriefItem,
  DefenceQuizQuestion,
} from "./data/defence-knowledge";
import { DifficultyLevel, OIRQuestion } from "@/types/ssb";

const DEFENCE_FEEDS = [
  {
    name: "Google News · Indian Defence",
    url: "https://news.google.com/rss/search?q=(%22Indian+Army%22+OR+%22Indian+Navy%22+OR+%22Indian+Air+Force%22+OR+%22Ministry+of+Defence%22+OR+DRDO+OR+HAL)+when:14d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    name: "PIB Government of India",
    url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Reg=3",
  },
];

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? decodeXmlEntities(m[1]) : "";
}

function classifyDefenceCategory(title: string): DefenceBriefItem["category"] {
  const t = title.toLowerCase();
  if (/\b(navy|ins |submarine|maritime|naval|aircraft carrier)\b/i.test(t)) {
    return "Indian Navy";
  }
  if (/\b(air force|iaf|tejas|rafale|sukhoi|fighter|helicopter|hal )\b/i.test(t)) {
    return "Indian Air Force";
  }
  if (/\b(exercise|drill|malabar|yudh|garuda|varuna|shakti|operation)\b/i.test(t)) {
    return "Operations & Exercises";
  }
  if (/\b(drdo|missile|brahmos|pinaka|akash|radar|drone|satellite|uav)\b/i.test(t)) {
    return "Weapons & Platforms";
  }
  if (/\b(army|infantry|artillery|regiment|corps|border|ladakh|siachen)\b/i.test(t)) {
    return "Indian Army";
  }
  return "Current Affairs";
}

function isDefenceRelevant(title: string): boolean {
  return /\b(army|navy|air force|iaf|defence|defense|drdo|hal|mod|missile|submarine|ins |fighter|exercise|border|military|cds|ncc|nda|afcat|coast guard|theatre command|president|armed forces)\b/i.test(
    title
  );
}

export function parseRssItems(xml: string, fallbackSource: string): DefenceBriefItem[] {
  const matches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const out: DefenceBriefItem[] = [];

  for (const itemXml of matches.slice(0, 25)) {
    const rawTitle = extractTag(itemXml, "title");
    const link = extractTag(itemXml, "link");
    const pubDateRaw = extractTag(itemXml, "pubDate");
    const desc = extractTag(itemXml, "description");
    const sourceTag = extractTag(itemXml, "source");

    if (!rawTitle || !link) continue;
    if (!isDefenceRelevant(rawTitle)) continue;

    // Strip trailing " - Source Name" from Google News titles
    let cleanTitle = rawTitle;
    let sourceName = sourceTag || fallbackSource;
    const dashIdx = rawTitle.lastIndexOf(" - ");
    if (dashIdx > 20 && rawTitle.length - dashIdx < 45) {
      cleanTitle = rawTitle.slice(0, dashIdx).trim();
      if (!sourceTag) sourceName = rawTitle.slice(dashIdx + 3).trim();
    }

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString().slice(0, 10)
      : parsedDate.toISOString().slice(0, 10);

    const category = classifyDefenceCategory(cleanTitle);
    const summaryText =
      desc && desc.length > 35 && !desc.includes(cleanTitle)
        ? desc.slice(0, 220)
        : `Latest ${category} update reported via ${sourceName} on ${isoDate}. Review strategic implications for SSB Personal Interview, Lecturette, and GD.`;

    out.push({
      id: `live-${crypto.createHash("sha1").update(link).digest("hex").slice(0, 10)}`,
      title: cleanTitle,
      category,
      summary: summaryText,
      keyFacts: [
        `Category: ${category}`,
        `Published: ${isoDate} (${sourceName})`,
        "Prepare a 45-second factual brief and one strategic takeaway for Interview & GD.",
      ],
      publishedDate: isoDate,
      sourceName,
      sourceUrl: link,
    });
  }
  return out;
}

export async function syncLiveDefenceNews(force = false): Promise<{
  briefings: DefenceBriefItem[];
  syncedNow: boolean;
  lastSyncedAt: string | null;
}> {
  const db = getDb();
  const existingRows = db
    .prepare("SELECT * FROM live_briefings ORDER BY published_date DESC, fetched_at DESC LIMIT 20")
    .all() as Array<Record<string, unknown>>;

  const latestFetch = existingRows[0]?.fetched_at ? String(existingRows[0].fetched_at) : null;
  const isStale =
    !latestFetch || Date.now() - new Date(latestFetch).getTime() > 6 * 60 * 60 * 1000;

  if (!force && !isStale && existingRows.length > 0) {
    return {
      briefings: mergeWithCurated(existingRows),
      syncedNow: false,
      lastSyncedAt: latestFetch,
    };
  }

  const fetchedItems: DefenceBriefItem[] = [];
  for (const feed of DEFENCE_FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "VanguardSSB/1.0 (+https://vanguard-ssb-academy.vercel.app)" },
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) continue;
      const xml = await res.text();
      fetchedItems.push(...parseRssItems(xml, feed.name));
    } catch {
      // Graceful fallback to existing / curated if offline
    }
  }

  const now = new Date().toISOString();
  if (fetchedItems.length > 0) {
    const seenTitles = new Set<string>();
    const deduped = fetchedItems.filter((item) => {
      const key = item.title.toLowerCase().slice(0, 55);
      if (seenTitles.has(key)) return false;
      seenTitles.add(key);
      return true;
    });

    const upsert = db.prepare(`
      INSERT INTO live_briefings (id, title, category, summary, key_facts_json, published_date, source_name, source_url, fetched_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,
        category=excluded.category,
        summary=excluded.summary,
        key_facts_json=excluded.key_facts_json,
        published_date=excluded.published_date,
        source_name=excluded.source_name,
        source_url=excluded.source_url,
        fetched_at=excluded.fetched_at
    `);

    for (const item of deduped.slice(0, 12)) {
      upsert.run(
        item.id,
        item.title,
        item.category,
        item.summary,
        JSON.stringify(item.keyFacts),
        item.publishedDate,
        item.sourceName,
        item.sourceUrl,
        now
      );
    }
  }

  const updatedRows = db
    .prepare("SELECT * FROM live_briefings ORDER BY published_date DESC, fetched_at DESC LIMIT 20")
    .all() as Array<Record<string, unknown>>;

  return {
    briefings: mergeWithCurated(updatedRows),
    syncedNow: fetchedItems.length > 0,
    lastSyncedAt: updatedRows[0]?.fetched_at ? String(updatedRows[0].fetched_at) : latestFetch,
  };
}

function mergeWithCurated(rows: Array<Record<string, unknown>>): DefenceBriefItem[] {
  const live: DefenceBriefItem[] = rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    category: r.category as DefenceBriefItem["category"],
    summary: String(r.summary),
    keyFacts: safeParseJson<string[]>(r.key_facts_json as string, []),
    publishedDate: String(r.published_date),
    sourceName: String(r.source_name),
    sourceUrl: String(r.source_url),
  }));
  return [...live, ...DEFENCE_BRIEFINGS];
}

export function getActiveDefenceQuizzes(): DefenceQuizQuestion[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM dynamic_questions WHERE kind = 'DEFENCE_MCQ' ORDER BY created_at DESC LIMIT 12"
    )
    .all() as Array<Record<string, unknown>>;

  const dynamicQs = rows
    .map((r) => safeParseJson<DefenceQuizQuestion | null>(r.payload_json as string, null))
    .filter((q): q is DefenceQuizQuestion => Boolean(q && q.question && q.options?.length));

  return [...dynamicQs, ...DEFENCE_QUIZZES];
}

export async function generateDynamicDefenceQuizzes(userId: string): Promise<DefenceQuizQuestion[]> {
  const { briefings } = await syncLiveDefenceNews(false);
  const liveHeadlines = briefings.slice(0, 6);
  const config = getUserAIConfig(userId);

  const ai = await callExternalLLMJson<{
    questions: Array<{
      topic: string;
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }>;
  }>(
    config,
    "You are a Defence Exam & SSB GK Question Author. Generate 4 factual, unambiguous multiple-choice questions based on the provided recent Indian Defence headlines and Armed Forces fundamentals. Return JSON { questions: [{ topic, question, options (4 strings), correctIndex (0-3), explanation }] }.",
    JSON.stringify(liveHeadlines.map((b) => ({ title: b.title, category: b.category, date: b.publishedDate, source: b.sourceName })))
  );

  const generated: DefenceQuizQuestion[] = [];
  const now = new Date().toISOString();

  if (ai?.questions?.length) {
    for (const q of ai.questions.slice(0, 4)) {
      if (q.options?.length === 4) {
        generated.push({
          id: `dq-ai-${crypto.randomUUID().slice(0, 8)}`,
          topic: q.topic || "Live Current Affairs",
          question: q.question,
          options: q.options,
          correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
          explanation: q.explanation,
        });
      }
    }
  } else {
    // Procedural generator anchored directly on live RSS briefings + core defence pool
    const top = liveHeadlines[0];
    const second = liveHeadlines[1] || top;
    if (top) {
      const catChoices = Array.from(
        new Set([top.category, "Indian Navy", "Indian Air Force", "Weapons & Platforms", "Indian Army"])
      ).slice(0, 4);
      const correctIdx = Math.max(0, catChoices.indexOf(top.category));
      generated.push({
        id: `dq-live-${crypto.randomUUID().slice(0, 8)}`,
        topic: "Live Defence Update",
        question: `Recent defence briefing (${top.publishedDate}): "${top.title.slice(0, 95)}..." primarily pertains to which domain?`,
        options: catChoices,
        correctIndex: correctIdx,
        explanation: `Reported by ${top.sourceName} on ${top.publishedDate} under ${top.category}.`,
      });
    }
    if (second) {
      const sources = Array.from(
        new Set([second.sourceName, "DRDO Official Portal", "ARTRAC Shimla", "Coast Guard Bulletin"])
      ).slice(0, 4);
      generated.push({
        id: `dq-live-${crypto.randomUUID().slice(0, 8)}`,
        topic: "Source Verification",
        question: `Which news/official source published the ${second.publishedDate} update on "${second.title.slice(0, 75)}..."?`,
        options: sources,
        correctIndex: Math.max(0, sources.indexOf(second.sourceName)),
        explanation: `Source recorded: ${second.sourceName} (${second.publishedDate}).`,
      });
    }

    // Add randomized foundational defence GK items from rotating fact pool
    const rotatingPool: Omit<DefenceQuizQuestion, "id">[] = [
      {
        topic: "Integrated Commands",
        question: "Where is India's only integrated Tri-Service operational theatre command (ANC) headquartered?",
        options: ["Kochi", "Sri Vijaya Puram (Port Blair)", "Visakhapatnam", "Mumbai"],
        correctIndex: 1,
        explanation: "Andaman & Nicobar Command (ANC) is headquartered at Sri Vijaya Puram (Port Blair).",
      },
      {
        topic: "Military Academies",
        question: "Where do NDA cadets pursuing Naval entry complete their final commissioning training?",
        options: ["IMA Dehradun", "INA Ezhimala", "OTA Chennai", "AFA Dundigal"],
        correctIndex: 1,
        explanation: "Indian Naval Academy (INA) is located at Ezhimala, Kerala.",
      },
    ];
    for (const item of rotatingPool) {
      generated.push({
        id: `dq-gen-${crypto.randomUUID().slice(0, 8)}`,
        ...item,
      });
    }
  }

  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO dynamic_questions (id, kind, topic, difficulty, payload_json, source_title, source_url, created_at)
    VALUES (?, 'DEFENCE_MCQ', ?, 'Intermediate', ?, ?, ?, ?)
  `);
  for (const q of generated) {
    insert.run(
      q.id,
      q.topic,
      JSON.stringify(q),
      liveHeadlines[0]?.title || "Live Defence Sync",
      liveHeadlines[0]?.sourceUrl || "",
      now
    );
  }

  return getActiveDefenceQuizzes();
}

export function generateProceduralOIRSet(difficulty: DifficultyLevel = "Intermediate"): OIRQuestion[] {
  const randInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  // 1. Dynamic Number Series
  const start = randInt(3, 9);
  const mult = difficulty === "Beginner" ? 2 : 2;
  const add = randInt(1, 4);
  const seq = [start];
  for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] * mult + add);
  const ans1 = seq[seq.length - 1] * mult + add;

  // 2. Dynamic Time-Speed-Distance
  const speedA = randInt(30, 50);
  const hours = randInt(2, 5);
  const dist = speedA * hours;
  const newSpeed = speedA + 10;
  const minsSaved = Math.round((hours - dist / newSpeed) * 60);

  // 3. Dynamic Coding-Decoding (+shift)
  const words = ["BRAVO", "DELTA", "TIGER", "EAGLE", "SCOUT"];
  const baseWord = words[randInt(0, words.length - 1)];
  const shift = difficulty === "Beginner" ? 1 : difficulty === "Intermediate" ? 2 : 3;
  const shiftWord = (w: string, s: number) =>
    w
      .split("")
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + s) % 26) + 65))
      .join("");
  const codedBase = shiftWord(baseWord, shift);
  const targetWord = words[(words.indexOf(baseWord) + 1) % words.length];
  const codedTarget = shiftWord(targetWord, shift);

  // 4. Dynamic Direction Sense (Pythagorean triple)
  const triples = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [8, 15, 17],
  ];
  const [nKm, eKm, hyp] = triples[randInt(0, triples.length - 1)];

  return [
    {
      id: `oir-dyn-${crypto.randomUUID().slice(0, 6)}`,
      category: "Pattern Recognition",
      difficulty,
      prompt: `Find the next number in the series: ${seq.join(", ")}, ?`,
      options: [String(ans1 - 2), String(ans1), String(ans1 + 3), String(ans1 + 6)],
      correctIndex: 1,
      explanation: `Each term follows (previous × ${mult}) + ${add}. So ${seq[seq.length - 1]} × ${mult} + ${add} = ${ans1}.`,
    },
    {
      id: `oir-dyn-${crypto.randomUUID().slice(0, 6)}`,
      category: "Numerical Ability",
      difficulty,
      prompt: `A supply convoy covers ${dist} km at ${speedA} km/h. If speed increases to ${newSpeed} km/h, approximately how many minutes earlier will it arrive?`,
      options: [`${minsSaved} mins`, `${minsSaved + 12} mins`, `${Math.max(5, minsSaved - 10)} mins`, `${minsSaved + 20} mins`],
      correctIndex: 0,
      explanation: `Original time = ${hours} hrs. New time = ${dist}/${newSpeed} = ${(dist / newSpeed).toFixed(2)} hrs. Time saved ≈ ${minsSaved} minutes.`,
    },
    {
      id: `oir-dyn-${crypto.randomUUID().slice(0, 6)}`,
      category: "Verbal Reasoning",
      difficulty,
      prompt: `In a signal cipher, ${baseWord} is coded as ${codedBase}. How is ${targetWord} coded in the same system?`,
      options: [shiftWord(targetWord, shift + 1), codedTarget, shiftWord(targetWord, shift - 1), shiftWord(targetWord, shift + 2)],
      correctIndex: 1,
      explanation: `Each letter shifts forward by +${shift} alphabetical positions, turning ${targetWord} into ${codedTarget}.`,
    },
    {
      id: `oir-dyn-${crypto.randomUUID().slice(0, 6)}`,
      category: "Logical Reasoning",
      difficulty,
      prompt: `A patrol moves ${nKm} km North, then turns East and marches ${eKm} km. What is the straight-line distance from base?`,
      options: [`${hyp} km`, `${nKm + eKm} km`, `${hyp + 2} km`, `${Math.max(2, hyp - 2)} km`],
      correctIndex: 0,
      explanation: `By Pythagoras theorem: √(${nKm}² + ${eKm}²) = √(${nKm * nKm + eKm * eKm}) = ${hyp} km.`,
    },
  ];
}

export async function getDynamicGTOTopics(): Promise<{
  gdTopics: Array<{ id: string; title: string; prompt: string; isLive?: boolean }>;
  lecturetteTopics: string[];
}> {
  const { briefings } = await syncLiveDefenceNews(false);
  const liveBriefs = briefings.filter((b) => b.id.startsWith("live-")).slice(0, 4);

  const gdTopics = liveBriefs.map((b) => ({
    id: `gd-${b.id}`,
    title: `${b.title} (${b.publishedDate})`,
    prompt: `Debate the strategic, operational, and preparedness implications of this recent ${b.category} development reported by ${b.sourceName}.`,
    isLive: true,
  }));

  const lecturetteTopics = liveBriefs.map(
    (b) => `${b.category}: ${b.title.slice(0, 75)}`
  );

  return { gdTopics, lecturetteTopics };
}
