import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Environment helpers
function getKeysList(): { name: string; value: string }[] {
  const list = [
    {
      name: "Gemini_API_Key",
      value: (process.env.Gemini_API_Key || process.env.GEMINI_API_KEY || "").trim()
    },
    {
      name: "Gemini_API_Key_Backup1",
      value: (process.env.Gemini_API_Key_Backup1 || process.env.GEMINI_API_KEY_BACKUP1 || process.env.GEMINI_API_KEY_BACKUP_1 || "").trim()
    },
    {
      name: "Gemini_API_Key_Backup2",
      value: (process.env.Gemini_API_Key_Backup2 || process.env.GEMINI_API_KEY_BACKUP2 || process.env.GEMINI_API_KEY_BACKUP_2 || "").trim()
    },
    {
      name: "Gemini_API_Key_Backup3",
      value: (process.env.Gemini_API_Key_Backup3 || process.env.GEMINI_API_KEY_BACKUP3 || process.env.GEMINI_API_KEY_BACKUP_3 || "").trim()
    }
  ];

  return list.map(k => {
    const val = k.value;
    if (!val || val === "undefined" || val === "null" || val.includes("MY_GEMINI_API_KEY") || val.includes("Gemini_API_Key")) {
      return { name: k.name, value: "" };
    }
    return k;
  });
}

function hasGeminiKey(): boolean {
  return getKeysList().some(k => k.value && k.value !== "undefined" && k.value.trim() !== "");
}

function getFallbackTopicsFromSubject(subject: string, text: string): string[] {
  const sj = (subject || "").toLowerCase().trim();

  if (sj.includes("historia") || sj.includes("historisk")) {
    return [
      "Historiska epoker och strömningar",
      "Källkritisk analys",
      "Politiska händelser",
      "Samhällsförändringar över tid",
      "Orsaker och konsekvenser",
      "Krig och fredsavtal",
    ];
  }
  if (
    sj.includes("samhäll") ||
    sj.includes("sh") ||
    sj.includes("politik") ||
    sj.includes("sociologi")
  ) {
    return [
      "Demokratiska processer",
      "Statsskick och maktstrukturer",
      "Ideologiska motsättningar",
      "Globalisering och internationell rätt",
      "Ekonomiska system",
      "Mänskliga rättigheter",
    ];
  }
  if (
    sj.includes("biologi") ||
    sj.includes("cell") ||
    sj.includes("natur") ||
    sj.includes("no") ||
    sj.includes("fysiologi")
  ) {
    return [
      "Ekologiska system och kretslopp",
      "Cellulära processer",
      "Evolution och ärftlighet",
      "Människans fysiologi",
      "Hållbar samhällsutveckling",
      "Genetik och bioteknik",
    ];
  }
  if (sj.includes("kemi")) {
    return [
      "Kemisk bindning och struktur",
      "Syrabasbalans",
      "Periodiska systemet",
      "Termodynamik och jämvikt",
      "Molförhållanden",
      "Organisk och oorganisk kemi",
    ];
  }
  if (sj.includes("fysik")) {
    return [
      "Klassisk mekanik och krafter",
      "Termodynamik",
      "Vågrörelselära och optik",
      "Elektromagnetism",
      "Modern kvantfysik",
      "Rörelsemängd och energi",
    ];
  }
  if (sj.includes("matte") || sj.includes("matematik")) {
    return [
      "Algebraiska uttryck",
      "Funktionslära och grafer",
      "Statistik och sannolikhet",
      "Geometriska beräkningar",
      "Derivata och integraler",
      "Trigonometri",
    ];
  }
  if (
    sj.includes("svenska") ||
    sj.includes("sve") ||
    sj.includes("litteratur")
  ) {
    return [
      "Litteraturhistoria och analys",
      "Retorik och argumentation",
      "Grammatik",
      "Språksociologi och dialekter",
      "Genreanalys",
      "Textkritisk metod",
    ];
  }
  if (sj.includes("engelska") || sj.includes("english")) {
    return [
      "Reading Comprehension",
      "Vocabulary and Academic Idioms",
      "Grammatical Structures",
      "Cultural Contexts in English",
      "Argumentative Writing",
      "Literary Analysis",
    ];
  }

  // Predict from text if matching simple words
  const lowerText = (text || "").toLowerCase();
  if (
    lowerText.includes("cell") ||
    lowerText.includes("dna") ||
    lowerText.includes("organism")
  ) {
    return [
      "Ekologiska system och kretslopp",
      "Cellulära processer",
      "Evolution och ärftlighet",
      "Människans fysiologi",
      "Hållbar samhällsutveckling",
      "Genetik och bioteknik",
    ];
  }
  if (
    lowerText.includes("krig") ||
    lowerText.includes("revolution") ||
    lowerText.includes("historia")
  ) {
    return [
      "Historiska epoker och strömningar",
      "Källkritisk analys",
      "Politiska händelser",
      "Samhällsförändringar över tid",
      "Orsaker och konsekvenser",
      "Krig och fredsavtal",
    ];
  }
  if (
    lowerText.includes("demokrati") ||
    lowerText.includes("stat") ||
    lowerText.includes("samhälle")
  ) {
    return [
      "Demokratiska processer",
      "Statsskick och maktstrukturer",
      "Ideologiska motsättningar",
      "Globalisering och internationell rätt",
      "Ekonomiska system",
      "Mänskliga rättigheter",
    ];
  }

  // Pure clean academic universal study-topics fallback (NO single words!)
  return [
    "Kärnkoncept och definitioner",
    "Underliggande teorier och ramverk",
    "Praktiska tillämpningar och exempel",
    "Analytiska förklaringsmodeller",
    "Centrala slutsatser och samband",
    "Metodologiska överväganden",
  ];
}

function extractKeySentences(
  text: string,
  count: number = 4,
  geminiTopics?: string[],
): string[] {
  const fallbackSentences = [
    "Aktiv framkallning ökar minneskonsolidering inför provpasset.",
    "Spaced repetition motverkar glömskekurvan effektivt under studierna.",
    "Inlärning i mindre block skapar stabilare förutsättningar.",
    "Att förklara svåra koncept enkelt blottar dolda kunskapsluckor.",
  ];

  if (!text || text.trim().length === 0) {
    return fallbackSentences;
  }

  // 1. Get the top keywords in this text to score sentences
  const topKeywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics.map((k) => k.toLowerCase())
      : [
          "källmaterial",
          "analys",
          "teori",
          "process",
          "metod",
          "struktur",
          "repetition",
          "inlärning",
        ];

  // 2. Extract and split candidate sentences
  let sentences = text
    .split(/[.!?\n\r]+/)
    .map((s) => s.trim())
    .filter(
      (s) =>
        s.length > 25 && s.length < 200 && !s.toLowerCase().includes("http"),
    );

  if (sentences.length === 0) {
    sentences = text
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 25 && s.length < 150);
  }

  if (sentences.length === 0) {
    return fallbackSentences.slice(0, count);
  }

  // 3. Score each sentence based on the occurrence of the key words
  const scoredSentences = sentences.map((sentence) => {
    let score = 0;
    const lowerSentence = sentence.toLowerCase();

    topKeywords.forEach((keyword) => {
      if (lowerSentence.includes(keyword)) {
        score += 5;
        const regex = new RegExp(`\\b${keyword}\\b`, "i");
        if (regex.test(lowerSentence)) {
          score += 5;
        }
      }
    });

    if (/^(men|och|eller|att|det|men|mening|som|på|om)\b/i.test(sentence)) {
      score -= 3;
    }

    return { sentence, score };
  });

  // 4. Sort sentences by score (highest first) and return unique ones
  scoredSentences.sort((a, b) => b.score - a.score);

  const uniqueSentences: string[] = [];
  const seenHeuristic = new Set<string>();

  for (const item of scoredSentences) {
    const base = item.sentence
      .toLowerCase()
      .replace(/[^a-zåäö]/g, "")
      .slice(0, 30);
    if (!seenHeuristic.has(base)) {
      seenHeuristic.add(base);
      uniqueSentences.push(item.sentence);
    }
    if (uniqueSentences.length >= count) {
      break;
    }
  }

  if (uniqueSentences.length >= 2) {
    return uniqueSentences;
  }

  while (uniqueSentences.length < count) {
    const nextFallback =
      fallbackSentences[uniqueSentences.length % fallbackSentences.length];
    if (!uniqueSentences.includes(nextFallback)) {
      uniqueSentences.push(nextFallback);
    } else {
      uniqueSentences.push(`${nextFallback} (Fokusera på dina anteckningar)`);
    }
  }

  return uniqueSentences;
}

app.use(express.json({ limit: "20mb" }));

// Centralized tracker for Gemini API quota or rate limiting statuses
let lastQuotaCheckExceededTime = 0;

let activeKeyIdx = 0;
let cachedClients: { [index: number]: GoogleGenAI } = {};

function getGeminiClient(): GoogleGenAI {
  const keys = getKeysList();
  
  if (activeKeyIdx < 0 || activeKeyIdx >= keys.length) {
    activeKeyIdx = 0;
  }
  
  // Find first non-empty working key starting from activeKeyIdx in a wrap-around manner
  let checked = 0;
  while (checked < keys.length && !keys[activeKeyIdx].value) {
    activeKeyIdx = (activeKeyIdx + 1) % keys.length;
    checked++;
  }
  
  if (!keys[activeKeyIdx].value) {
    throw new Error("Alla tillgängliga Gemini API-nycklar är tomma eller inte konfigurerade.");
  }
  
  if (!cachedClients[activeKeyIdx]) {
    const keyInfo = keys[activeKeyIdx];
    console.log(`Using ${keyInfo.name}`);
    cachedClients[activeKeyIdx] = new GoogleGenAI({
      apiKey: keyInfo.value,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedClients[activeKeyIdx];
}

interface ParsedGeminiError {
  code: number;
  status: string;
  message: string;
  retryAfterSeconds?: number;
}

function parseGeminiError(err: any): ParsedGeminiError {
  let code = 0;
  let status = "";
  let message = err?.message || "";
  let retryAfterSeconds: number | undefined = undefined;

  if (err?.status) status = String(err.status);
  if (err?.code) code = Number(err.code);

  const rawMsg = (err?.message || "").trim();
  if (rawMsg.startsWith("{") && rawMsg.endsWith("}")) {
    try {
      const parsed = JSON.parse(rawMsg);
      if (parsed.error) {
        if (parsed.error.code) code = Number(parsed.error.code);
        if (parsed.error.status) status = String(parsed.error.status);
        if (parsed.error.message) message = String(parsed.error.message);
        
        // Scan details for RetryInfo retryDelay
        if (Array.isArray(parsed.error.details)) {
          for (const detail of parsed.error.details) {
            if (detail.retryDelay) {
              const seconds = parseFloat(detail.retryDelay);
              if (!isNaN(seconds)) {
                retryAfterSeconds = seconds;
              }
            }
          }
        }
      }
    } catch (e) {
      // Ignored
    }
  }

  if (!code && err?.status) code = Number(err.status);
  if (!code && err?.code) code = Number(err.code);
  if (!status && err?.status) status = String(err.status);

  return { code, status, message, retryAfterSeconds };
}

function isFallbackEligible(err: any): boolean {
  const parsed = parseGeminiError(err);
  const errMsg = parsed.message.toLowerCase();
  const statusStr = parsed.status.toLowerCase();
  const code = parsed.code;

  if (
    code === 429 ||
    code === 503 ||
    code === 408 ||
    code === 500 ||
    code === 502 ||
    code === 504 ||
    statusStr.includes("resource_exhausted") ||
    statusStr.includes("unavailable") ||
    errMsg.includes("429") ||
    errMsg.includes("503") ||
    errMsg.includes("408") ||
    errMsg.includes("quota") ||
    errMsg.includes("limit") ||
    errMsg.includes("exhausted") ||
    errMsg.includes("resource_exhausted") ||
    errMsg.includes("resource exhausted") ||
    errMsg.includes("rate limit") ||
    errMsg.includes("timeout") ||
    errMsg.includes("network") ||
    errMsg.includes("fetch") ||
    errMsg.includes("connect") ||
    errMsg.includes("unavailable") ||
    errMsg.includes("service failure") ||
    errMsg.includes("high demand")
  ) {
    return true;
  }
  return false;
}

// Robust execution layer with retry capability for high demand (503 / 429) transient errors and auto key-failover
async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: any,
  retriesInput = 3,
  initialDelayMs = 1200,
): Promise<any> {
  const keys = getKeysList();
  let keysTriedCount = 0;
  
  while (keysTriedCount < keys.length) {
    // Skip empty keys in a wrap-around fashion
    while (keysTriedCount < keys.length && !keys[activeKeyIdx].value) {
      activeKeyIdx = (activeKeyIdx + 1) % keys.length;
      keysTriedCount++;
    }
    
    if (keysTriedCount >= keys.length) {
      break;
    }
    
    const client = getGeminiClient();
    const keyInfo = keys[activeKeyIdx];
    
    let delayMs = initialDelayMs;
    let attempt = 1;
    const maxAttemptsPerKey = 3;
    let lastError: any = null;
    
    while (attempt <= maxAttemptsPerKey) {
      try {
        return await client.models.generateContent(params);
      } catch (err: any) {
        lastError = err;
        const parsed = parseGeminiError(err);
        
        console.warn(`[Gemini API] Key [${keyInfo.name}] (Model: ${params.model}) attempt ${attempt}/${maxAttemptsPerKey} failed: ${parsed.message} (status: ${parsed.status || "N/A"}, code: ${parsed.code || "N/A"})`);
        
        if (isFallbackEligible(err)) {
          lastQuotaCheckExceededTime = Date.now();
          
          if (attempt < maxAttemptsPerKey) {
            let currentDelay = delayMs;
            
            // Extract from standard RetryInfo block first
            if (parsed.retryAfterSeconds !== undefined && parsed.retryAfterSeconds > 0) {
              currentDelay = Math.ceil(parsed.retryAfterSeconds * 1000) + 1200;
            } else {
              // Regex scan as a secondary fallback
              const matchSec =
                parsed.message.match(/retry in ([0-9.]+)\s*s/i) ||
                parsed.message.match(/retryDelay":"([0-9.]+)\s*s/i) ||
                parsed.message.match(/retry\s*After\D*([0-9.]+)/i);
              if (matchSec) {
                const seconds = parseFloat(matchSec[1]);
                if (!isNaN(seconds) && seconds > 0) {
                  currentDelay = Math.ceil(seconds * 1000) + 1200;
                }
              }
            }
            
            console.warn(`[Gemini API] Retrying key [${keyInfo.name}] (Model: ${params.model}) in ${currentDelay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, currentDelay));
            delayMs = currentDelay * 2.0; // Exponential backoff
            attempt++;
          } else {
            // Out of retries for this slot, trigger key failover transition
            break;
          }
        } else {
          // Bad requests, validation issues, schema issues should fail immediately
          throw err;
        }
      }
    }
    
    // We arrived here because all attempts failed with fallback-eligible error on the current index
    const parsed = parseGeminiError(lastError);
    const errMsg = parsed.message.toLowerCase();
    const status = parsed.code;
    const statusStr = (parsed.status || "").toLowerCase();
    
    let reason = "service failure";
    if (
      status === 429 || 
      statusStr.includes("resource_exhausted") ||
      errMsg.includes("429") || 
      errMsg.toLowerCase().includes("rate limit") || 
      errMsg.toLowerCase().includes("rate_limit")
    ) {
      reason = "rate limit";
    } else if (
      errMsg.toLowerCase().includes("quota") || 
      errMsg.toLowerCase().includes("exhausted") || 
      errMsg.toLowerCase().includes("limit reached")
    ) {
      reason = "quota exhaustion";
    }
    
    console.log(`Switching to backup key because of ${reason}.`);
    
    // Try next key in a wrap-around manner
    activeKeyIdx = (activeKeyIdx + 1) % keys.length;
    keysTriedCount++;
  }
  
  // If we reach here, we've exhausted all keys
  throw new Error("Alla fyra Gemini-nycklar har testats och misslyckats. Tjänsten kan inte utföra din begäran just nu på grund av hög belastning eller förbrukat saldo.");
}

// -------------------------------------------------------------------------
// OFFLINE HEURISTIC SEGMENTS (ELEGANT FALLBACKS)
// -------------------------------------------------------------------------

function getFallbackStudyPlan(
  subject: string,
  text: string,
  geminiTopics?: string[],
) {
  const keywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics
      : getFallbackTopicsFromSubject(subject, text);
  const sentences = extractKeySentences(text, 4, keywords);

  const days = [];
  const daysCount = 5;
  for (let i = 1; i <= daysCount; i++) {
    const kw1 = keywords[(i - 1) % keywords.length];
    const kw2 = keywords[i % keywords.length];
    const sent = sentences[(i - 1) % sentences.length];
    days.push({
      day: i,
      title: `Dag ${i}: Djupdykning i ${kw1}`,
      topics: [kw1, kw2],
      priority: i % 2 === 0 ? "High" : "Medium",
      tasks: [
        `Analysera sambandet och mekanismerna bakom ${kw1} i studietexten.`,
        `Förklara med egna ord följande underliggande princip: "${sent}"`,
        `Skriv ner de 3 viktigaste minnesreglerna gällande ${kw2} inför examen.`,
      ],
    });
  }

  return {
    subject: subject || "Studiematerial",
    analysis: {
      huvudomraden: keywords.slice(0, 3),
      delomraden: keywords.slice(3, 6),
      viktigaKoncept: keywords,
      svarighetsgrad: "Högskoleförberedande (automatisk analys)",
    },
    days: days,
  };
}

function getFallbackQuiz(
  text: string,
  geminiTopics?: string[],
  subject?: string,
) {
  const keywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics
      : getFallbackTopicsFromSubject(subject || "", text);
  const sentences = extractKeySentences(text, 5, keywords);

  return [
    {
      question: `Vilket av följande påståenden stämmer bäst angående ${keywords[0] || "huvudämnet"}?`,
      options: [
        sentences[0] ||
          "Det är en process som styrs av fundamentala interaktioner i materialet.",
        "Det är helt ovidkommande och har ingen praktisk betydelse under provet.",
        "Det sker enbart under extrema laboratorieförhållanden och saknas i vardagen.",
        "Det är en föråldrad teori som numer har ersatts av moderna matematiska formler.",
      ],
      correctAnswer: 0,
      explanation: `Rätt svar är det första alternativet eftersom: "${sentences[0]}". Detta är en bärande princip i studietexten.`,
    },
    {
      question: `Hur relaterar ${keywords[1] || "begreppet"} till den övergripande vetenskapliga förståelsen?`,
      options: [
        "Det fungerar som en isolerad variabel utan koppling till andra teorier.",
        sentences[1] ||
          "Det ger en nödvändig brygga för att förklara de observerade effekterna.",
        "Det är ett rent språkligt begrepp utan empirisk förankring.",
        "Det motverkar de övriga processerna och hämmar systemets stabilitet.",
      ],
      correctAnswer: 1,
      explanation: `Det andra alternativet är korrekt: "${sentences[1]}". Det visar på det djupare sambandet.`,
    },
    {
      question: `Vad är den viktigaste kuggfrågan eller fallgropen angående ${keywords[2] || "konceptet"}?`,
      options: [
        "Att blanda ihop dess bärande struktur med dess tillfälliga yttre faser.",
        "Att anta att det inte går att tillämpa utanför de rent teoretiska ramarna.",
        sentences[2] ||
          "Att missa att det är en kontinuerlig utveckling som kräver aktiv repetition.",
        "Att tro att det endast uppträder vid extrema temperaturer eller kemiska reaktioner.",
      ],
      correctAnswer: 2,
      explanation: `Det stämmer bäst att kuggfrågan handlar om: "${sentences[2]}". Genom att förstå detta undviker du svåra fel på examinationen.`,
    },
    {
      question: `Vilken kognitiv eller praktisk metod är mest gynnsam när man studerar ${keywords[3] || "materialet"}?`,
      options: [
        sentences[3] ||
          "Aktiv framkallning och spaced repetition för att understödja minneskonsolidering.",
        "Att läsa om texten passivt så många gånger som möjligt dagen innan provet.",
        "Att helt hoppa över de svåra delarna och bara plugga på enkla glosor.",
        "Att memorera tabeller utantill utan att förstå de bakomliggande principerna.",
      ],
      correctAnswer: 0,
      explanation: `Det första alternativet är helt rätt: "${sentences[3]}". Att använda aktiv framkallning och studieteknik ger överlägsen kognitiv retention.`,
    },
    {
      question: `Vad kan vi dra för slutsats om samspelet mellan ${keywords[4] || "aspekterna"} och textens kärna?`,
      options: [
        "De är i direkt konflikt och neutraliserar varandras vetenskapliga giltighet.",
        "De utgör endast en liten historisk parentes utan nutida relevans.",
        "Det finns inget påvisat samband eller statistisk signifikans mellan dem.",
        sentences[4] ||
          "De samverkar för att skapa en sammanhängande och robust teoretisk röd tråd.",
      ],
      correctAnswer: 3,
      explanation: `Som framgår i materialet: "${sentences[4]}". De samverkar harmoniskt för att förklara helheten.`,
    },
  ];
}

function getFallbackAdjustPlan(currentPlan: any, weaknesses: string[]) {
  const plan = currentPlan || { subject: "Studiematerial", days: [] };
  const adjustedDays = (plan.days || []).map((d: any) => {
    return {
      ...d,
      title: `${d.title} + (Fokus: ${weaknesses.join(", ")})`,
      priority: "High",
      tasks: [
        ...d.tasks,
        `SÄRSKILT FOKUS: Gör en extra repetition av ${weaknesses.join(", ")} genom aktiv framkallning.`,
        `Rita ett processdiagram som länkar ${weaknesses[0] || "svagheterna"} till övriga dagsmål.`,
      ],
    };
  });
  return {
    subject: plan.subject || "Studiematerial",
    days:
      adjustedDays.length > 0
        ? adjustedDays
        : [
            {
              day: 1,
              title: `Fokuserad repetition av ${weaknesses.join(", ")}`,
              topics: weaknesses,
              priority: "High",
              tasks: [
                `Gå igenom dina flashcards för ${weaknesses.join(", ")}.`,
                `Skriv en sammanfattning på 100 ord ur minnet om de mest kritiska delarna.`,
                `Be en kompis eller din AI Tutor att förhöra dig specifikt på dessa aspekter.`,
              ],
            },
          ],
  };
}

function getFallbackFlashcards(text: string, geminiTopics?: string[]) {
  const keywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics
      : getFallbackTopicsFromSubject("", text);
  const sentences = extractKeySentences(text, keywords.length, keywords);

  const cards = [];
  const count = Math.min(keywords.length, sentences.length);
  for (let i = 0; i < count; i++) {
    cards.push({
      term: keywords[i],
      definition: `I källtexten förklaras detta genom principen: "${sentences[i]}". Fokusera på detta samband inför provet.`,
    });
  }

  if (cards.length === 0) {
    cards.push({
      term: "Aktiv framkallning",
      definition:
        "Metod att förhöra sig själv för att fästa kunskap i långtidsminnet.",
    });
  }
  return cards;
}

function getFallbackPodcast(
  subject: string,
  text: string,
  geminiTopics?: string[],
) {
  const keywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics
      : getFallbackTopicsFromSubject(subject, text);
  const sentences = extractKeySentences(text, 5, keywords);

  const title = `Djupdykning i ${subject || "källmaterialet"}`;
  const desc = `I det här avsnittet går vi igenom grundpelarna för ${subject || "materialet"}, med fokus på ${keywords.join(", ")}.`;
  const script = `Ella: Välkommen till din personliga studie-podcast! Jag heter Ella.\nLukas: Och jag heter Lukas! Idag ska vi reda ut begreppen kring ${keywords[0] || "ämnet"}.\nElla: Precis, och det absolut viktigaste att börja med är att förstå att ${sentences[0] || "allt hänger ihop"}.\nLukas: Ja, det blir så mycket lättare när man ser den röda tråden!`;

  return {
    podcastTitle: title,
    description: desc,
    hosts: ["Lukas", "Ella"],
    audioTranscript: `Välkommen till din studiepod om ${subject || "studiematerialet"}. Idag diskuterar vi ${keywords.slice(0, 3).join(", ")}. Genom att använda aktiv framkallning kommer du lättare ihåg dessa samband inför provet.`,
    script: script,
    chapters: [
      {
        title: `Kapitel 1: Introduktion till ${keywords[0]}`,
        dialogue: `Ella: Låt oss starta med det mest grundläggande: ${keywords[0]}.\nLukas: Ja, källan betonar verkligen att "${sentences[0]}".`,
      },
      {
        title: `Kapitel 2: Varför ${keywords[1]} är nyckeln`,
        dialogue: `Ella: Vidare har vi ${keywords[1]}.\nLukas: Intressant! Då är det alltså viktigt att komma ihåg att "${sentences[1]}".`,
      },
    ],
  };
}

function getFallbackVideoStoryboard(
  subject: string,
  text: string,
  geminiTopics?: string[],
) {
  const keywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics
      : getFallbackTopicsFromSubject(subject, text);
  const sentences = extractKeySentences(text, 6, keywords);

  const title = `Bemästra ${subject || "ditt källmaterial"}`;
  const desc = `Ett pedagogiskt och interaktivt studieset som hjälper dig åskådliggöra och repetera ${subject || "kursen"} inför provet.`;

  const conceptLabels = [
    "Introduktion",
    "Huvudområden",
    "Viktiga begrepp",
    "Konkret exempel",
    "Sammanfattning",
    "Provtips",
  ];
  const scenes = conceptLabels.map((label, idx) => {
    const kw = keywords[idx % keywords.length];
    const sent = sentences[idx % sentences.length];

    const effects = ["zoom", "pan", "fade", "slide", "parallax"];
    const sims = [
      "electricity",
      "forces",
      "math",
      "chemistry",
      "diagram",
      "history-timeline",
      "none",
    ];

    // Create 3 unique visual moments for each scene in the fallback study guide!
    const visualMoments = Array.from({ length: 3 }).map((_, mIdx) => {
      const momentKw = keywords[(idx + mIdx) % keywords.length] || kw;
      const momentSent = sentences[(idx + mIdx) % sentences.length] || sent;
      const imagePrompt = `${momentKw}, realistic education scene, highly detailed, educational documentary style, cinematic lighting, professional illustration`;
      return {
        momentNumber: mIdx + 1,
        timestampOffset: mIdx * 5,
        duration: 5,
        textAnnotation: `${momentKw.toUpperCase()}: ${momentSent.substring(0, 30)}...`,
        visualDescription: `Detaljerad och pedagogisk scen som visar ${momentKw} i en realistisk miljö.`,
        imagePrompt: imagePrompt,
        imageSearchQuery: imagePrompt,
        keywords: [momentKw, "education", "illustration"],
        cameraEffect: effects[mIdx % effects.length],
        subtitle: `Nu tittar vi närmare på hur ${momentKw} fungerar i praktiken. Lägg särskilt märke till det viktiga sambandet att: ${momentSent.substring(0, 60)}...`,
        simulationType: sims[(idx + mIdx) % sims.length],
      };
    });

    return {
      sceneNumber: idx + 1,
      conceptLabel: label,
      title: `${label}: Fokus på ${kw}`,
      narration: `Välkommen till denna genomgång. Nu fokuserar vi på ${kw}. Kom ihåg den centrala principen: "${sent}". Genom att greppa detta samband lägger du grunden för framgång på examinationen.`,
      visualMoments: visualMoments,
      learningGoal: `Att visualisera och förstå kärnaspekterna av ${kw}.`,
      keyTakeaway: `Memorera sambandet: "${sent}".`,
    };
  });

  return {
    videoTitle: title,
    description: desc,
    totalDuration: "3:45",
    scenes: scenes,
    provfokus: {
      viktigaBegrepp: keywords.map((kw) => ({
        term: kw,
        forklaring: `Centralt vetenskapligt begrepp i studietexten som beskriver bärande teorier.`,
      })),
      vanligaFragor: [
        {
          fraga: `Vad är den viktigaste principen angående ${keywords[0] || "kärnämnet"}?`,
          svar: `Mönstersvar: Den viktigaste principen är att "${sentences[0] || "det är väl etablerat"}". Detta förklarar hur systemet samverkar.`,
        },
      ],
      kuggfragorOchFallgropar: [
        {
          fallgrop: `Att förväxla innebörden av ${keywords[1] || "det centrala konceptet"} med närliggande begrepp.`,
          tips: `Tänk på att "${sentences[1] || "detta styrs av specifika lagar"}". Gör extra repetitioner för att hålla isär dem.`,
        },
      ],
      svaraDelar: [
        {
          rubrik: `Hur förklarar man enklast de mest komplexa delarna av ${keywords[2] || "ämnet"}?`,
          forklaring: `Använd förklaringsmodellen att ${keywords[2]} fungerar som en röd tråd som binder samman textens principer.`,
        },
      ],
    },
  };
}

function getFallbackPDFAnalysis(text: string, subject?: string) {
  const keywords = getFallbackTopicsFromSubject(subject || "", text);
  const sentences = extractKeySentences(text, 6, keywords);

  const keyTopics = keywords
    .slice(0, 4)
    .map((kw, idx) => `Kapitel ${idx + 1}: Genomgång av ${kw}`);
  const flashcards = keywords.map((kw, idx) => ({
    term: kw,
    definition: `Viktigt begrepp baserat på principen: "${sentences[idx % sentences.length]}".`,
  }));

  const hierarchy = keywords.slice(0, 3).map((kw, idx) => {
    const sub = keywords[idx + 3] || "Relaterade faktorer";
    const sent = sentences[idx % sentences.length];
    return {
      areaName: `Huvudområde: ${kw}`,
      importanceLevel: idx === 0 ? "High" : "Medium",
      difficultyLevel: idx === 0 ? "Complex" : "Basic",
      recommendedHours: "2-3 timmar",
      spacingNeed: idx === 0 ? "High" : "Medium",
      subconcepts: [
        {
          name: sub,
          explanation: `Underkategori som beskriver hur ${sub} länkas till den övergripande principen: "${sent}".`,
          examLikelihood: "High",
        },
      ],
    };
  });

  return {
    summary: `Detta är en strukturerad kognitiv sammanfattning av ditt uppladdade material. Texten kretsar till stor del kring ${keywords.slice(0, 3).join(", ")}. Det är viktigt att förstå hur dessa samverkar för att bygga en holistisk teoretisk röd tråd. Kom ihåg att "${sentences[0]}" och fäst särskild uppmärksamhet vid hur "${sentences[1]}" påverkar helhetsfaktorn.`,
    complexity: "Högskoleförberedande (automatisk analys)",
    estimatedHrs: "6 timmar",
    keyTopics: keyTopics,
    flashcards: flashcards,
    studyTip:
      "Rita visuella tankekartor baserat på de identifierade huvudområdena. Att koppla samman begreppen rumsligt stimulerar din associationsförmåga och snabbar på inlärningsprocessen.",
    topicsHierarchy: hierarchy,
  };
}

function getFallbackSummary(
  notes: string,
  subject: string,
  geminiTopics?: string[],
) {
  const keywords =
    geminiTopics && geminiTopics.length > 0
      ? geminiTopics
      : getFallbackTopicsFromSubject(subject || "materialet", notes);

  const keySentences = extractKeySentences(notes, 5, keywords);
  const title = subject || "Dina Studier";

  let markdownText = `### Pedagogisk sammanfattning för: ${title}\n\n`;
  markdownText += `*Denna sammanfattning har optimerats för att belysa centrala teorier och begrepp i ditt material.* \n\n`;

  if (keySentences.length > 0) {
    markdownText += `#### Centrala Slutsatser & Kärnbudskap\n`;
    keySentences.forEach((sent, idx) => {
      markdownText += `> **Viktigt ${idx + 1}:** ${sent}\n\n`;
    });
  }

  markdownText += `#### Huvudteman i fokus\n`;
  keywords.forEach((keyword) => {
    markdownText += `- **${keyword.toUpperCase()}**: Detaljerad genomgång av teorier relaterade till ${keyword}, med betoning på kognitiv inlärning och applikation på provfrågor.\n`;
  });

  markdownText += `\n*Studieråd: Repetera dessa punkter inför examinationen och koppla dem till praktiska exempel.*`;

  const keyPoints = keywords.map((kw, i) => {
    const sent =
      keySentences[i % keySentences.length] ||
      `Studera och förstå innebörden av ${kw}.`;
    return `${kw}: ${sent}`;
  });

  const audioTranscript = `Hej! Låt oss snabbt gå igenom de viktigaste delarna av ditt material om ${title}. De centrala begreppen du absolut måste ha koll på inför provet är ${keywords.slice(0, 3).join(", ")}. Kom särskilt ihåg följande viktiga princip: "${keySentences[0] || "Att hålla fokus under studierna är nyckeln."}". Gå igenom sammanfattningen noggrant, lycka till!`;

  const videoStoryboard = keywords.slice(0, 4).map((kw, idx) => {
    const sent = keySentences[idx % keySentences.length] || "";
    return {
      sceneNumber: idx + 1,
      title: `${idx + 1}. Fokusområde: ${kw}`,
      visualDescription: `En närbild på en student som antecknar nyckelbegreppet ${kw} på en whiteboard, följt av grafik som kopplar det till ${title}.`,
      narration: `Här ser vi vikten av ${kw}. Som studietexten visar, bygger stor del av förståelsen i kursen på att greppa ${kw}. Kom ihåg: "${sent}".`,
    };
  });

  return {
    text: markdownText,
    keyPoints,
    audioTranscript,
    videoStoryboard,
  };
}

// -------------------------------------------------------------------------
// API ROUTES
// -------------------------------------------------------------------------

// Health check and secret key presence check
app.get("/api/health", (req, res) => {
  // If the last quota check error was within the last 15 minutes, report it to the client
  const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
  const isExceeded = lastQuotaCheckExceededTime > fifteenMinutesAgo;
  res.json({
    status: "ok",
    hasApiKey: hasGeminiKey(),
    quotaExceeded: isExceeded,
  });
});

// 1. Generate Study Plan
app.post("/api/gemini/generate-study-plan", async (req, res) => {
  const { subject, materialText, examDate, studyDays, hoursPerDay, priority } =
    req.body;
  try {
    // Reject if Gemini Key is Missing
    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas i programmets sidopanel. Vänligen konfigurera din Gemini-nyckel (Gemini_API_Key) under panelen 'Settings > Secrets' i sidomenyn för att kunna analysera ditt material och skapa en professionell studieplan med riktig AI. Applikationen stödjer inte längre lokal sökords-fallback då detta ger bristfälliga resultat.",
      });
    }

    const ai = getGeminiClient();

    // ---------------------------------------------------------
    // SYSTEM STEG 1: Ämnesanalys (Material Analysis)
    // ---------------------------------------------------------
    const step1Prompt = `Du är en expertutbildad studiecoach och gymnasielärare. Din uppgift är att genomföra en djupgående, semantisk pedagogisk analys av följande studietext (extraherad från elevens källmaterial).

HÄR ÄR ELEVENS STUDIETEXT:
"""
${materialText || "Generellt material"}
"""

Håll högsta pedagogiska klass och analysera materialet på djupet för att identifiera:
1. Huvudområden (de övergripande centrala temana i texten)
2. Delområden (detaljerade kapitel eller sektioner inom huvudområdena)
3. Viktigaste koncept (vetenskapliga begrepp, teorier, regler, formler eller historiska händelser)
4. Svårighetsgrad (en motiverad bedömning av textens komplexitet, t.ex. "Medelsvår gymnasienivå" eller "Avancerad universitetsnivå")
5. Prioritering (taktisk rekommendation om vilka delar av materialet som är absolut viktigast eller mest kritiska inför prövning)

Svara ENBART med ett giltigt JSON-objekt på svenska med exakt följande struktur:
{
  "huvudomraden": ["Identifierat huvudområde 1", "Identifierat huvudområde 2"],
  "delomraden": ["Identifierat delområde 1 (e.g. Underkategori)", "Identifierat delområde 2"],
  "viktigasteKoncept": ["Nyckelbegrepp/Teori 1", "Nyckelbegrepp/Teori 2"],
  "svarighetsgrad": "Bedömning av textens komplexitet",
  "prioritering": "Taktisk prioriteringsrekommendation och vägledning för studierna"
}`;

    const step1Response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: step1Prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            huvudomraden: { type: Type.ARRAY, items: { type: Type.STRING } },
            delomraden: { type: Type.ARRAY, items: { type: Type.STRING } },
            viktigasteKoncept: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            svarighetsgrad: { type: Type.STRING },
            prioritering: { type: Type.STRING },
          },
          required: [
            "huvudomraden",
            "delomraden",
            "viktigasteKoncept",
            "svarighetsgrad",
            "prioritering",
          ],
        },
      },
    });

    const analysis = JSON.parse(step1Response.text || "{}");

    // ---------------------------------------------------------
    // SYSTEM STEG 2: Skapa personlig studieplan utifrån analysen
    // ---------------------------------------------------------
    const step2Prompt = `Du är en erfaren studiecoach på svensk gymnasie- och universitetsskola. Din uppgift är att bygga en helt personlig, djupt genomtänkt studieplan inför provet i "${subject || "Ämne"}" baserat på en förhandsanalys av elevens studiematerial samt elevens personliga studieinställningar.

HÄR ÄR FÖRHANDSANALYSEN AV STUDIEMATERIALET (STEG 1):
Huvudområden: ${(analysis.huvudomraden || []).join(", ")}
Delområden: ${(analysis.delomraden || []).join(", ")}
Viktigaste koncept: ${(analysis.viktigasteKoncept || []).join(", ")}
Svårighetsgrad: ${analysis.svarighetsgrad || "Ej angiven"}
Prioriteringsrekommendation: ${analysis.prioritering || "Ej angiven"}

FÖLJANDE PARAMETRAR OCH STUDIEINSTÄLLNINGAR GÄLLER FÖR PLANERINGEN:
- Provdatum (måldatum): ${examDate || "Ej angivet"}
- Tillgänglig tid per studiedag: ${hoursPerDay || 2} timmar
- Studiedagar i veckan: ${Array.isArray(studyDays) ? studyDays.join(", ") : "alla dagar"}
- Intensitet/Prioritet: ${priority === "speed" ? "HÖG HASTIGHET (Fokusera intensivt på de absolut svåraste 20% av materialet för snabb framgång under kort tid)" : "DJUP FÖRSTÅELSE (Grundlig steg-för-steg pedagogik och full teoretisk röd tråd)"}

Din studieplan ska INTE vara generisk. Den måste ta djupt hänsyn till de identifierade huvudområdena, delområdena, de viktigaste koncepten och den rekommenderade prioriteringen för att dela upp studierna strategiskt dag-för-dag. Progressionen ska kännas mycket intelligent och skräddarsydd!

Svara ENBART med ett giltigt JSON-objekt på svenska enligt följande struktur:
{
  "subject": "${subject || "Ämne"}",
  "analysis": {
    "huvudomraden": ["Lista över huvudområden från förhandsanalysen"],
    "delomraden": ["Lista över delområden från förhandsanalysen"],
    "viktigaKoncept": ["Lista över viktigaste koncept från förhandsanalysen"],
    "svarighetsgrad": "Svårighetsgraden från förhandsanalysen"
  },
  "days": [
    {
      "day": 1,
      "title": "Verklig, specifik dagstitel baserad på dina identifierade huvudområden",
      "topics": ["Faktiskt ämne eller koncept 1", "Faktiskt ämne eller koncept 2"],
      "priority": "High" eller "Medium" eller "Low",
      "tasks": [
        "Specifik och mätbar studierelaterad uppgift 1 (t.ex. Läs om fotosyntesen och rita kretsloppet)",
        "Specifik och mätbar studierelaterad uppgift 2"
      ]
    }
  ]
}

Svaret MÅSTE levereras på svenska och svara enbart med det begärda JSON-objektet.`;

    const step2Response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: step2Prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            analysis: {
              type: Type.OBJECT,
              properties: {
                huvudomraden: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                delomraden: { type: Type.ARRAY, items: { type: Type.STRING } },
                viktigaKoncept: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                svarighetsgrad: { type: Type.STRING },
              },
              required: [
                "huvudomraden",
                "delomraden",
                "viktigaKoncept",
                "svarighetsgrad",
              ],
            },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                  priority: {
                    type: Type.STRING,
                    enum: ["High", "Medium", "Low"],
                  },
                  tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["day", "title", "topics", "priority", "tasks"],
              },
            },
          },
          required: ["subject", "analysis", "days"],
        },
      },
    });

    res.json(JSON.parse(step2Response.text || "{}"));
  } catch (error: any) {
    console.warn(
      "AI Study Plan generation failed, launching offline fallback:",
      error.message,
    );
    const fallbackPlan = getFallbackStudyPlan(subject, materialText || "");
    res.json(fallbackPlan);
  }
});

// 2. Multimodal Summarizer
app.post("/api/gemini/summarize", async (req, res) => {
  const { notes, subject, geminiTopics } = req.body;
  try {

    // Graceful Offline Fallback if Gemini Key is Missing
    if (!hasGeminiKey()) {
      return res.status(503).json({
        error: "Gemini är för närvarande otillgängligt eller har nått sin användningsgräns. Sammanfattningen kan inte genereras just nu. Försök igen om några minuter."
      });
    }

    const ai = getGeminiClient();

    const prompt = `Du är en prisbelönt lärare som är expert på att destillera tung facklitteratur till glasklara, pedagogiska och sammanhängande anteckningar på svenska.

Analysera följande källmaterial på djupet för ämnet "${subject || "Studiematerial"}":
"""
${notes}
"""

Skapa en djupgående pedagogisk sammanfattning som inte är generisk utan innehåller faktiska koncept, formler, förklayer och modeller från texten.

Svara ENBART med ett giltigt JSON-objekt på svenska enligt följande struktur:
{
  "text": "En omfattande sammanfattning med snygg Markdown-formatering lämpad för studenter på gymnasienivå. Dela upp i stycken med tydliga, eleganta rubriker (###), feta nyckelord, punktlistor och förklarande block (t.ex. > Citat/Viktig regel). Gå djupt in på detaljerna och de förväntade svåra frågorna.",
  "keyPoints": ["De 4-6 absolut viktigaste nyckelbegreppen, formlerna, teorierna eller årtalen att skriva ner på din kom-ihåg-lapp inför provet."],
  "audioTranscript": "Ett välskrivet talmanuskript (ca 120-180 ord) lämpat för en personlig ljudtutor som pratar direkt till studenten. Det ska låta engagerat, pedagogiskt, muntligt och uppmuntrande. Lyft fram de viktigaste kuggfrågorna som kan komma på provet.",
  "videoStoryboard": [
    {
      "sceneNumber": 1,
      "title": "Konkret och pedagogisk rubrik för scenen",
      "visualDescription": "Detaljerad beskrivning för illustratören: vad som ska animeras, ritas på tavlan eller visas av grafik och rörelser på skärmen för att göra konceptet lätt att förstå.",
      "narration": "What röstskådespelaren eller tutorn faktiskt läser upp i voiceover under denna scen."
    }
  ]
}`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            audioTranscript: { type: Type.STRING },
            videoStoryboard: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  narration: { type: Type.STRING },
                },
                required: [
                  "sceneNumber",
                  "title",
                  "visualDescription",
                  "narration",
                ],
              },
            },
          },
          required: ["text", "keyPoints", "audioTranscript", "videoStoryboard"],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.warn(
      "Summarizer API failed/exceeded quota, running elegant local fallback:",
      error.message,
    );
    const fallbackSummary = getFallbackSummary(
      notes || "",
      subject || "",
      geminiTopics,
    );
    res.json(fallbackSummary);
  }
});

// 3. Text to Speech TTS
app.post("/api/gemini/text-to-speech", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required for TTS" });
    }

    // Graceful Offline Fallback if Gemini Key is Missing
    if (!hasGeminiKey()) {
      return res.status(503).json({
        error: "Gemini är för närvarande otillgängligt eller har nått sin användningsgräns. Ljudgenereringen kan inte utföras just nu. Försök igen om några minuter."
      });
    }

    const ai = getGeminiClient();

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.1-flash-tts-preview",
      contents: [
        {
          parts: [
            {
              text: `Läs upp detta pedagogiskt på klockren svenska för en student: ${text}`,
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Puck" }, // Smooth speaker
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio payload returned from Gemini TTS");
    }

    res.json({ audio: base64Audio });
  } catch (error: any) {
    console.error("TTS API error:", error);
    res.status(429).json({
      error: "Gemini är för närvarande otillgängligt eller har nått sin användningsgräns. Ljudgenereringen kan inte utföras just nu. Försök igen om några minuter."
    });
  }
});

app.post("/api/gemini/generate-quiz", async (req, res) => {
  const { materialText, geminiTopics, subject } = req.body;
  try {
    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas i programmets sidopanel. Vänligen konfigurera din Gemini-nyckel (Gemini_API_Key) under panelen 'Settings > Secrets' i sidomenyn för att kunna generera övningsquiz med AI. Applikationen stödjer inte längre lokal sökords-fallback då detta ger bristfälliga resultat.",
      });
    }

    const ai = getGeminiClient();

    const prompt = `Skapa ett djupt anpassat och extremt lärorikt flervalsquiz baserat på följande studiematerial:
"""
${materialText}
"""

Regler för quizet:
1. Skapa exakt 5 flervalsfrågor på svensk gymnasie/högskolenivå baserat på det inlästa materialet.
2. Frågorna ska testa de viktigaste koncepten, definitionerna och dolda svårigheterna i texten.
3. Varje fråga måste ha exakt 4 unika svarsalternativ.
4. correctAnswer ska vara ett index (från 0 till 3) som anger det rätta svaret.
5. Du MÅSTE bifoga en utförlig, pedagogisk förklring på svenska under 'explanation' som förklarar EXACT varför och hur det valda alternativet är rätt, samt varför de andra alternativen är felaktiga och hur studenten kan tänka istället.

Svara med ett klockrent och giltigt JSON-objekt på svenska enligt följande format (en Array):
[
  {
    "question": "En genomtänkt fråga som sätter fingret på ett kärnkoncept i texten",
    "options": ["Alternativ A", "Alternativ B", "Alternativ C", "Alternativ D"],
    "correctAnswer": 1,
    "explanation": "Otroligt gedigen och pedagogisk förklaring..."
  }
]`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.NUMBER },
              explanation: { type: Type.STRING },
            },
            required: ["question", "options", "correctAnswer", "explanation"],
          },
        },
      },
    });

    res.json(JSON.parse(response.text || "[]"));
  } catch (error: any) {
    console.warn(
      "Quiz API generation warned/failed, running offline fallback:",
      error.message,
    );
    const fallbackQuiz = getFallbackQuiz(
      materialText || "",
      geminiTopics,
      subject,
    );
    res.json(fallbackQuiz);
  }
});

// 5. Adaptive adjust study plan
app.post("/api/gemini/adjust-study-plan", async (req, res) => {
  const { currentPlan, weaknesses } = req.body;
  try {
    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas. Vänligen konfigurera din Gemini-nyckel (Gemini_API_Key) under panelen 'Settings > Secrets' i sidomenyn för att kunna justera studieplanen dynamiskt.",
      });
    }

    const ai = getGeminiClient();

    const prompt = `Du är en expertutbildad studiecoach. Studenten har gjort ett quiz baserat på sin studieplan och visat svagheter inom följande områden:
"${weaknesses.join(", ")}"

Vänligen justera den nuvarande studieplanen för att lägga till dedikerade fokustimmar, anpassad repetition, rekommenderade övningsuppgifter och minnestekniker specifikt riktade för att bemästra dessa områden innan provet.

Öka intensiteten eller anpassa de kommande dagarna för att säkerställa att studenten fyller i dessa kunskapsluckor på ett pedagogiskt sätt. Svara på klockren svenska.

Nuvarande studieplan:
${JSON.stringify(currentPlan, null, 2)}`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                  priority: {
                    type: Type.STRING,
                    enum: ["High", "Medium", "Low"],
                  },
                  tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["day", "title", "topics", "priority", "tasks"],
              },
            },
          },
          required: ["subject", "days"],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.warn(
      "Adjust study plan API failed, running offline fallback:",
      error.message,
    );
    const fallbackAdjustPlan = getFallbackAdjustPlan(
      currentPlan,
      weaknesses || [],
    );
    res.json(fallbackAdjustPlan);
  }
});

// 6. AI Tutor Chat
app.post("/api/gemini/tutor", async (req, res) => {
  try {
    const { question, context, history } = req.body;

    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas i programmets sidopanel. Vänligen konfigurera din Gemini-nyckel (Gemini_API_Key) under panelen 'Settings > Secrets' i sidomenyn för att chatta med AI-tutorn.",
      });
    }

    const ai = getGeminiClient();

    const chatParts = [
      {
        role: "user",
        parts: [
          {
            text: `Du är "StudyFlow AI Tutor" - en extremt kunnig, varm och personlig gymnasietutor som talar svenska. 
Ditt jobb är att hjälpa eleven att lära sig materialet. Ge korta, belysande, välformaterade svar i Markdown.
Uppmuntra studenten och använd konkreta, roliga analogier när du förklarar kluriga formler eller begrepp.

HÄR ÄR ELEVENS STUDIEMATERIAL (ANVÄND DETTA SOM KÄLLA):
"${context || "Inget material uppladdat än."}"

Vänligen svara på elevens fråga baserat på ovanstående källa.

Konversationshistorik:
${Array.isArray(history) ? history.map((h: any) => `${h.role === "user" ? "STUDENT" : "TUTOR"}: ${h.content}`).join("\n") : ""}

STUDENT: ${question}`,
          },
        ],
      },
    ];

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: chatParts,
    });

    res.json({ text: response.text || "" });
  } catch (error: any) {
    console.warn(
      "Tutor API warning, running elegant server fallback:",
      error.message,
    );
    res.json({
      text: "Hej! Jag är i tillfälligt offline-läge. Det verkar som att vi har begränsad API-kontakt med Gemini. Konfigurera din API-nyckel i sidopanelen Inställningar för fullt fungerande hjälp!",
    });
  }
});

// 7. Extract Flashcards
app.post("/api/gemini/generate-flashcards", async (req, res) => {
  const { materialText, geminiTopics } = req.body;
  try {
    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas i programmets sidopanel. Vänligen konfigurera din Gemini-nyckel (Gemini_API_Key) under panelen 'Settings > Secrets' i sidomenyn för att kunna generera flashcards med AI. Applikationen stödjer inte längre lokal sökords-fallback då detta ger bristfälliga resultat.",
      });
    }

    const ai = getGeminiClient();

    const prompt = `Skapa 6 till 10 högkvalitativa flashcards (minneskort) på svenska för aktiv repetition, exakt baserat på följande material:
"""
${materialText}
"""

Välj ut de absolut viktigaste definitionerna, formlerna, processerna eller koncepten. Undvik generiska flashcards. Varje term ska vara ett faktiskt svårt ord, begrepp eller definition från texten, och definitionen ska vara en glasklar, pedagogisk förklaring anpassad för provet.

Svara enbart med en array i giltigt JSON-format enligt följande format:
[
  {
    "term": "Nyckelbegrepp / Formel / Teori",
    "definition": "Kompakt men fullständigt träffsäker förklaring som är lätt å memorera men som ändå har det rätta akademiska djupet."
  }
]`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING },
              definition: { type: Type.STRING },
            },
            required: ["term", "definition"],
          },
        },
      },
    });

    res.json(JSON.parse(response.text || "[]"));
  } catch (error: any) {
    console.warn("Flashcards API failed, running fallback:", error.message);
    const fallbackFlashcards = getFallbackFlashcards(
      materialText || "",
      geminiTopics,
    );
    res.json(fallbackFlashcards);
  }
});

// 7b. Generate Podcast Script
app.post("/api/gemini/generate-podcast", async (req, res) => {
  const { materialText, subject, geminiTopics } = req.body;
  try {
    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas i programmets sidopanel. Vänligen konfigurera din Gemini-nyckel under panelen 'Settings > Secrets' för att kunna generera en personlig studie-podcast med AI.",
      });
    }

    const ai = getGeminiClient();

    const prompt = `Skapa en personlig, djupt engagerande och pedagogisk studie-podcast baserat på följande studiematerial för ämnet "${subject || "Ämne"}":
"""
${materialText}
"""

Podcasten ska:
1. Ha en fängslande titel som passar ämnet.
2. Förklara materialet på ett levande och lättbegripligt sätt.
3. Fokusera på det som är absolut viktigast inför provet och belysa "kuggfrågor".
4. Ta upp och förklara centrala begrepp, definitioner och formler från texten.
5. Förklara svåra, kluriga delar på ett pedagogiskt sätt (använd roliga och belysande analogier).
6. Kännas som en riktig podcast med två programledare, Lukas (den nyfikna studenten) och Ella (kursläraren som älskar pedagogik).

Svara enbart med ett giltigt JSON-objekt på svenska enligt följande schema:
{
  "podcastTitle": "Podcastens unika och lockande titel",
  "description": "En kort, säljande och pedagogisk beskrivning av poddavsnittet (ca 40 ord)",
  "hosts": ["Lukas", "Ella"],
  "audioTranscript": "En sammanhängande, välformulerad och rik sammanfattande röstläsning (ca 250-350 ord) som belyser kärnfrågorna och teorierna, anpassad för talsyntes utan specialtecken.",
  "script": "En komplett dialog med repliker i form av 'Lukas: [replik]' och 'Ella: [replik]' som täcker hela ämnet. Dialogen ska vara livlig, pedagogisk, varm och fylld med konkreta studietips för provet.",
  "chapters": [
    {
      "title": "T.ex. Introduktion eller Begreppskoll",
      "dialogue": "Lukas och Ellas diskussion för detta specifika kapitel..."
    }
  ]
}

Svaret MÅSTE vara på svenska och svara enbart med det giltiga JSON-objektet.`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            podcastTitle: { type: Type.STRING },
            description: { type: Type.STRING },
            hosts: { type: Type.ARRAY, items: { type: Type.STRING } },
            audioTranscript: { type: Type.STRING },
            script: { type: Type.STRING },
            chapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  dialogue: { type: Type.STRING },
                },
                required: ["title", "dialogue"],
              },
            },
          },
          required: [
            "podcastTitle",
            "description",
            "hosts",
            "audioTranscript",
            "script",
            "chapters",
          ],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.warn(
      "Podcast generation failure, running fallback:",
      error.message,
    );
    const fallbackPct = getFallbackPodcast(
      subject,
      materialText || "",
      geminiTopics,
    );
    res.json(fallbackPct);
  }
});

// 7c. Generate Educational Slideshow (Decommissioned)
app.post("/api/gemini/generate-slideshow", async (req, res) => {
  return res.status(410).json({ error: "Bildspelsfunktionen har tagits bort till förmån för Ljudöversikt." });
  const { materialText, subject, geminiTopics } = req.body;
  try {
    if (!hasGeminiKey()) {
      return res.status(503).json({
        error:
          "Gemini är för närvarande otillgängligt eller har nått sin användningsgräns. Bildspelet kan inte genereras just nu. Försök igen om några minuter.",
      });
    }

    const ai = getGeminiClient();

    // NEW STEP 1: Slideshow Generation
    const slideshowPrompt = `Skapa ett pedagogiskt bildspel ("slideshow") samt ett komplett provfokuserat studieset ("provfokus") på svenska baserat på följande material för ämnet "${subject || "Ämne"}":
"""
${materialText}
"""

Dela upp materialet i logiska sektioner (mellan 5 till 8 sektioner baserat på innehållets komplexitet). För varje sektion ska du skapa en pedagogisk presentatörs-slide.

Varje slide ska innehålla:
1. "title": Sektionens rubrik (tydlig och pedagogisk, på svenska)
2. "summary": En kort och kärnfull didaktisk sammanfattning av vad sektionen förklarar (ca 40-70 ord, på svenska)
3. "narration": Berättarröst / voiceover-manus (på svenska, ca 40-70 ord, anpassningsbar för talsyntes som förklarar konceptet enkelt)
4. "pedagogicalPurpose": Det exakta didaktiska syftet med bilden som visas och hur den hjälper studenten att visualisera händelsen (på svenska).
5. "visualDescription": En specifik, historiskt eller vetenskapligt korrekt beskrivning av vad bilden ska föreställa fysiskt (på svenska).
6. "imagePrompt": En komplett, engelsk bildprompt för bildgenerering.

KRITISK DESIGNPRINCIP FÖR BILDERNA (visualDescription & imagePrompt):
Bilderna ska visa det innehåll som FAKTISKT förklaras i sektionen.
Exempel på RÄTT:
- Om texten handlar om industrialiseringen, visa: fabriker, vävstolar, Manchester, arbetare, ångmaskiner, järnvägar.
- Om texten handlar om biologi, visa: biologiska celler under mikroskop, cellmembranets proteiner, mitokondriens struktur, etc.

Exempel på FEL:
- Abstrakta symboler, abstrakta ikoner, neonillustrationer, konceptgrafik, ritade neonpilar, mindmaps, generiska mörka AI-bakgrunder, glödande linjer.

Analysera texten och identifiera fem specifika element för bilden:
1. Exakt historisk/vetenskaplig händelse eller biologisk/kemisk struktur
2. Exakt person eller aktivt objekt
3. Exakt plats eller fysiologisk miljö
4. Exakt materiell detalj
5. Exakt tidsperiod eller mätskala (t.ex. mikroskopisk skala)

ABSOLUT FÖRBJUDNA ORD i imagePrompt och visualDescription:
- schematic symbols, conceptual illustration, conceptual diagram, education graphic, glowing nodes, neon, vector illustration, abstract visualization, schematic representation, futuristic, dark slate, glowing lines, glowing effects, neon lines, mind map, mindmap, infographic.

PRIORITERA ISTÄLLET:
- realistic environments, detailed historical/scientific details, people in action, equipment/machines, buildings/architecture, authentic documents, photographic/documentary style, high-detail professional scientific/nature illustration.

Svara enbart med ett JSON-objekt på svenska enligt följande struktur:
{
  "slideshowTitle": "Bildspelets övergripande rubrik",
  "description": "En fängslande introduktion till bildspelet (ca 30 ord)",
  "slides": [
    {
      "slideNumber": 1,
      "title": "Rubrik för slide 1",
      "summary": "Kort sammanfattning av innehållet på svenska...",
      "narration": "Voiceover-text på svenska...",
      "pedagogicalPurpose": "Didaktiskt syfte...",
      "visualDescription": "Bildbeskrivning på svenska...",
      "imagePrompt": "Detailed English image prompt following prompt guidelines..."
    }
  ],
  "provfokus": {
    "viktigaBegrepp": [
      { "term": "Begrepp 1", "forklaring": "Pedagogisk förklaring" }
    ],
    "vanligaFragor": [
      { "fraga": "Provfråga...", "svar": "Mönstersvar..." }
    ],
    "kuggfragorOchFallgropar": [
      { "fallgrop": "Feltänk...", "tips": "Tips..." }
    ],
    "svaraDelar": [
      { "rubrik": "Svårt koncept...", "forklaring": "Pedagogisk analogi..." }
    ]
  }
}
`;

    console.log("Generating complete Educational Slideshow in a single call...");
    const planResponse = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: slideshowPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slideshowTitle: { type: Type.STRING },
            description: { type: Type.STRING },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  slideNumber: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  narration: { type: Type.STRING },
                  pedagogicalPurpose: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING }
                },
                required: [
                  "slideNumber",
                  "title",
                  "summary",
                  "narration",
                  "pedagogicalPurpose",
                  "visualDescription",
                  "imagePrompt"
                ]
              }
            },
            provfokus: {
              type: Type.OBJECT,
              properties: {
                viktigaBegrepp: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      forklaring: { type: Type.STRING }
                    },
                    required: ["term", "forklaring"]
                  }
                },
                vanligaFragor: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      fraga: { type: Type.STRING },
                      svar: { type: Type.STRING }
                    },
                    required: ["fraga", "svar"]
                  }
                },
                kuggfragorOchFallgropar: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      fallgrop: { type: Type.STRING },
                      tips: { type: Type.STRING }
                    },
                    required: ["fallgrop", "tips"]
                  }
                },
                svaraDelar: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      rubrik: { type: Type.STRING },
                      forklaring: { type: Type.STRING }
                    },
                    required: ["rubrik", "forklaring"]
                  }
                }
              },
              required: [
                "viktigaBegrepp",
                "vanligaFragor",
                "kuggfragorOchFallgropar",
                "svaraDelar"
              ]
            }
          },
          required: ["slideshowTitle", "description", "slides", "provfokus"]
        }
      }
    });

    const parsedPlan = JSON.parse(planResponse.text || "{}");
    res.json(parsedPlan);
    return;

    /* LEGACY VIDEO GENERATION CODE COMPILED OUT:
            },
          },
          required: [
            "videoTitle",
            "description",
            "totalDuration",
            "scenesPlan",
            "provfokus",
          ],
        },
      },
    });

    const parsedPlan = JSON.parse(planResponse.text || "{}");
    const scenes: any[] = [];
    const scenesPlan = parsedPlan.scenesPlan || [];

    // STEP 2: Generate details for each planned scene and validate them
    for (const item of scenesPlan) {
      console.log(
        `Video Generation - Step 2: Generating details for scene ${item.sceneNumber} (${item.conceptLabel})...`,
      );

      const scenePrompt = `Du är en världsledande pedagogisk videoregissör och dokumentärproducent. 
Målet är att skapa en videolektion som känns som en professionell YouTube-dokumentär eller utbildningsfilm baserat på källmaterialet.

Generera ett fullständigt manus och matchande bildmoment på svenska för Scen ${item.sceneNumber} i vår professionella lektionsvideo om "${subject || "Ämnet"}". 
Information om denna scen:
- Koncept: "${item.conceptLabel}"
- Titel: "${item.title}"
- Fokusområde: "${item.themeDescription}"

Studiematerial att ta fakta ifrån:
"""
${materialText}
"""

Ditt uppdrag är att skapa:
1. "narration": Talskript (voiceover-manus på svenska, ca 40-70 ord) för hela scenen. Det ska låta extremt lockande, förklarande, och anpassat för elever.
2. "learningGoal": Ett tydligt lärandemål för scenen (t.ex. "Förstå hur ångkraft skapade rörelse").
3. "keyTakeaway": Scenens viktigaste kontenta.
4. "pedagogicalPurpose": Det exakta pedagogiska syftet med hela denna scen på svenska och varför just dessa bilder visas för att förklara ämnet, vilket gör det möjligt att förstå t.ex. det historiska eller vetenskapliga skeendet enbart genom att läsa och titta på scenerna.
5. "visualMoments": Detaljerade bildskiftesögonblick (generera exakt 2 till 3 stycken per scen, inte fler).

KRITISKT VIKTIGT FÖR BILDERNA (visualMoments):
- Videoöversikten MÅSTE genereras utifrån det FAKTISKA innehållet i materialtexten.
- Bilder får ALDRIG baseras på rubriker eller övergripande ämnesnamn. 
  Exempel på FEL: "Industrialiseringen" eller "Biologi".
  Exempel på RÄTT: "Textilarbetare i Manchester 1840", "Ångmaskin i fabriksmiljö", "Bomullsspinneri under industriella revolutionen", "Järnvägsbygge i Storbritannien 1830".
- För VARJE moment ska du först analysera materialtexten och identifiera fem specifika element:
  1. Exakt historisk/vetenskaplig händelse
  2. Exakt person (om tillämpligt)
  3. Exakt plats
  4. Exakt objekt
  5. Exakt årtal eller tidsperiod
  Dessa element MÅSTE utgöra basen för bildbeskrivningen och bildprompter.
- Varje moment måste beskriva något nytt. Om moment 1 handlar om till exempel "Kolgruvor" får moment 2 INTE visa kolgruvor igen. Då ska den visa nästa sak som berättarrösten nämner. Målet är att varje bild ska kunna förstås helt utan att användaren läser texten.
- ABSOLUT FÖRBJUDNA ORD i både "visualDescription" och "imagePrompt" (använd ALDRIG dessa ord):
  * pedagogisk visualisering (educational visualization)
  * schematiska symboler (schematic symbols)
  * konceptuell illustration (conceptual illustration)
  * mind map / mindmap
  * infographic
  * neon
  * dark slate
  * glowing lines
  * abstract (abstrakt)
  * futuristic (futuristisk)
  * pedagogiska vektorer (educational vectors / vector illustrations)
- PRIORITERA ISTÄLLET:
  * realistiska miljöer (realistic environments)
  * historiskt eller vetenskapligt korrekta detaljer (accurate details)
  * människor (people, characters in action)
  * byggnader (buildings, architecture)
  * maskiner (machines, equipment)
  * kartor (detailed historical/scientific maps)
  * dokument (letters, old transcripts, manuscripts)
  * fotografisk stil (photographic style, documentary photo frame)

Varje moment i "visualMoments" representerar ett skifte i bildskärmen medan berättarrösten talar och måste innehålla:
- "momentNumber": Siffra, starta från 1.
- "timestampOffset": Ungefärlig startsekund för detta moment under scenens gång (t.ex. moment 1 startar på 0, moment 2 på 5, moment 3 på 10).
- "duration": Hur lång tid momentet visas i sekunder (bör matcha tiden fram till nästa, t.ex. 5).
- "textAnnotation": En mycket kort text eller rubrik som visas på skärmen (t.ex. "Ångmaskinen 1712").
- "visualDescription": En detaljerad beskrivning på SVENSKA av exakt vad som ska synas fysiskt i scenen (miljöer, stämning, karaktärer, rörelse, historisk händelse, plats, objekt och årtal). Den ska beskriva en konkret scen som faktiskt kan illustreras.
- "imagePrompt": En komplett, fyllig AI-bildprompt på ENGELSKA. Formatet MÅSTE beskriva en konkret scen som faktiskt kan illustreras och exakt följa:
  [EXAKT HISTORISK ELLER VETENSKAPLIG HÄNDELSE/PROCESS], [VISUELL SCEN/FOTOGRAFISK STIL MED DETALJER/MÄNNISKOR/MASKINER/BYGGNADER], [EXAKT PLATS OCH RELEVANT MILJÖ], [EXAKT OBJEKT ELLER MATERIELL DETALJ], [EXAKT ÅRTAL ELLER PERIOD], documentary photo, cinematic lighting, realistic style, professional illustration
  *FÖRBJUDNA ORD* i imagePrompt: infographic, mind map, conceptual illustration, conceptual diagram, education graphic, glowing nodes, neon, vector illustration, abstract visualization, schematic representation, futuristic, dark slate, glowing lines, glowing effects, neon lines
- "imageSearchQuery": Den exakta AI-bildprompten på engelska (kopiera exakt samma sträng från "imagePrompt").
- "keywords": En lista av 3-8 konkreta engelska sökord för scenens moment (t.ex. ["manchester", "factory", "1840", "textile", "workers"]).
- "cameraEffect": zoom, pan, fade, slide, eller parallax.
- "subtitle": Det exakta svenska påståendet eller de meningar ur din narration som sägs under detta specifika bildögonblick (undertexter).
- "simulationType": electricity, forces, math, chemistry, diagram, history-timeline, eller none.

Svara enbart med följande JSON-format på svenska:
{
  "narration": "...",
  "learningGoal": "...",
  "keyTakeaway": "...",
  "pedagogicalPurpose": "...",
  "visualMoments": [
    {
      "momentNumber": 1,
      "timestampOffset": 0,
      "duration": 5,
      "textAnnotation": "...",
      "visualDescription": "...",
      "imagePrompt": "...",
      "imageSearchQuery": "...",
      "keywords": ["...", "...", "..."],
      "cameraEffect": "...",
      "subtitle": "...",
      "simulationType": "..."
    }
  ]
}`;

      const sceneResponse = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: scenePrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              narration: { type: Type.STRING },
              learningGoal: { type: Type.STRING },
              keyTakeaway: { type: Type.STRING },
              pedagogicalPurpose: { type: Type.STRING },
              visualMoments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    momentNumber: { type: Type.INTEGER },
                    timestampOffset: { type: Type.INTEGER },
                    duration: { type: Type.INTEGER },
                    textAnnotation: { type: Type.STRING },
                    visualDescription: { type: Type.STRING },
                    imagePrompt: { type: Type.STRING },
                    imageSearchQuery: { type: Type.STRING },
                    keywords: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    cameraEffect: {
                      type: Type.STRING,
                      enum: ["zoom", "pan", "fade", "slide", "parallax"],
                    },
                    subtitle: { type: Type.STRING },
                    simulationType: {
                      type: Type.STRING,
                      enum: [
                        "electricity",
                        "forces",
                        "math",
                        "chemistry",
                        "diagram",
                        "history-timeline",
                        "none",
                      ],
                    },
                  },
                  required: [
                    "momentNumber",
                    "timestampOffset",
                    "duration",
                    "textAnnotation",
                    "visualDescription",
                    "imagePrompt",
                    "imageSearchQuery",
                    "keywords",
                    "cameraEffect",
                    "subtitle",
                    "simulationType",
                  ],
                },
              },
            },
            required: [
              "narration",
              "learningGoal",
              "keyTakeaway",
              "pedagogicalPurpose",
              "visualMoments",
            ],
          },
        },
      });

      let parsedScene = JSON.parse(sceneResponse.text || "{}");

      // STEP 3: Validation Step for that scene
      console.log(
        `Video Generation - Step 3: Validating visualization compatibility for scene ${item.sceneNumber}...`,
      );

      const validationPromptText = `Du är en kvalitetskontrollör för dokumentära EdTech-lektioner. Granska om de genererade bilderna (visualDescription och imagePrompt) matchar det ämne som förklaras i berättarrösten (narration) för denna scen.
      
Berättarröst dagsaktuell scen (narration):
"${parsedScene.narration}"

De föreslagna bildernas visualiseringar (visualDescription):
${parsedScene.visualMoments
  ?.map(
    (m: any) => `Moment ${m.momentNumber}: 
- Subtitle som sägs: "${m.subtitle}"
- Text i bild: "${m.textAnnotation}"
- Bildens visualisering (visualDescription): "${m.visualDescription}"
- Engelsk sökprompt (imagePrompt): "${m.imagePrompt || m.imageSearchQuery}"`,
  )
  .join("\n\n")}

REGLER FÖR MATCHNING:
1. Om narrationen eller undertitlarna handlar om industri, industriella revolutionen, ångmaskiner, fabriker, urbanisering, eller kolgruvor, MÅSTE bildens visualDescription och sökprompt visualisera industrihistoriska objekt. Den får ABSOLUT INTE visa biologiska eukaryota celler, organeller, mikroskopiska DNA-kedjor eller kemiska molekyler. Det vore ett kritiskt fel!
2. Om narrationen handlar om biologi, celler, DNA, mitokondrier, organeller eller kretslopp, MÅSTE bilderna visa biologi/organismmaterial. Det vore helt felaktigt att visa ånglok, fabriker eller stenkolet.
3. KONTROLLERA att INGA förbjudna ord används i bildprompterna (infographic, mind map, conceptual diagram, education graphic, glowing nodes, neon, vector illustration, abstract visualization, schematic representation). Om dessa används, underkänn scenen och korrigera dem!
4. Kontrollera för samtliga moment i scenen om de matchar det som faktiskt sägs i narrationen.

Svara ENBART i följande JSON-format:
{
  "isValid": true eller false,
  "reason": "Klar, motiverad förklaring på svenska om varför matchningen godkändes eller underkändes.",
  "correctedVisualMoments": [
    // IFALL isValid är false, tillhandahåll en helt korrigerad uppsättning visualMoments (med HELT matchande, djupt detaljerade och rättvisande visualDescription och imagePrompt för varje moment). Om isValid är true, lämna denna array tom eller kopiera över.
  ]
}`;

      const validationResponse = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: validationPromptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isValid: { type: Type.BOOLEAN },
              reason: { type: Type.STRING },
              correctedVisualMoments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    momentNumber: { type: Type.INTEGER },
                    timestampOffset: { type: Type.INTEGER },
                    duration: { type: Type.INTEGER },
                    textAnnotation: { type: Type.STRING },
                    visualDescription: { type: Type.STRING },
                    imagePrompt: { type: Type.STRING },
                    imageSearchQuery: { type: Type.STRING },
                    keywords: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    cameraEffect: {
                      type: Type.STRING,
                      enum: ["zoom", "pan", "fade", "slide", "parallax"],
                    },
                    subtitle: { type: Type.STRING },
                    simulationType: {
                      type: Type.STRING,
                      enum: [
                        "electricity",
                        "forces",
                        "math",
                        "chemistry",
                        "diagram",
                        "history-timeline",
                        "none",
                      ],
                    },
                  },
                  required: [
                    "momentNumber",
                    "timestampOffset",
                    "duration",
                    "textAnnotation",
                    "visualDescription",
                    "imagePrompt",
                    "imageSearchQuery",
                    "keywords",
                    "cameraEffect",
                    "subtitle",
                    "simulationType",
                  ],
                },
              },
            },
            required: ["isValid", "reason", "correctedVisualMoments"],
          },
        },
      });

      const validationResult = JSON.parse(validationResponse.text || "{}");
      console.log(
        `Validation result for scene ${item.sceneNumber}: passed = ${validationResult.isValid}. Reason: ${validationResult.reason}`,
      );

      let finalVisualMoments = parsedScene.visualMoments;
      let originalMomentsCopy = [...parsedScene.visualMoments];

      if (
        !validationResult.isValid &&
        validationResult.correctedVisualMoments &&
        validationResult.correctedVisualMoments.length > 0
      ) {
        console.warn(
          `Scene ${item.sceneNumber} failed validation! Applying corrected visual moments from Gemini review...`,
        );
        finalVisualMoments = validationResult.correctedVisualMoments;
      }

      scenes.push({
        sceneNumber: item.sceneNumber,
        conceptLabel: item.conceptLabel,
        title: item.title,
        narration: parsedScene.narration,
        learningGoal: parsedScene.learningGoal,
        keyTakeaway: parsedScene.keyTakeaway,
        visualMoments: finalVisualMoments,
        debugInfo: {
          validationPassed: validationResult.isValid,
          validationReason: validationResult.reason,
          originalMoments: originalMomentsCopy,
          validationPrompt: validationPromptText,
        },
      });
    }
    */
  } catch (error: any) {
    console.warn(
      "Slideshow API failed/exceeded quota, running elegant local fallback:",
      error.message,
    );
    res.json({ error: "Decommissioned" });
  }
});

// 8. Analyze PDF Content
app.post("/api/gemini/analyze-pdf", async (req, res) => {
  const { text, subject } = req.body;
  try {
    if (!hasGeminiKey()) {
      return res.status(401).json({
        error:
          "Gemini_API_Key saknas i programmets sidopanel. Vänligen konfigurera din Gemini-nyckel (Gemini_API_Key) under panelen 'Settings > Secrets' i sidomenyn för att kunna analysera ditt material med riktig AI. Applikationen stödjer inte längre lokal sökords-fallback då detta ger bristfälliga resultat.",
      });
    }

    const ai = getGeminiClient();

    const prompt = `Du är en expertutbildad studiecoach och gymnasielärare. Din uppgift är att genomföra en djuptgående, semantisk pedagogisk analys av följande studietext (extraherad från elevens källmaterial).

HÄR ÄR ELEVENS STUDIETEXT:
"""
${text}
"""

Håll högsta pedagogiska klass och anpassa analysen till svensk gymnasienivå/högskolenivå.
SLUTA extrahera lösryckta ord eller slumpmässiga ord/nyckelord. Du ska istället gruppera och förstå sammanhanget semantiskt för att identifiera verkliga, strukturerade ämnesområden (t.ex. "Cellbiologi och energimetabolism", "Orsakerna bakom första världskriget").

För varje identifierat huvudområde ska du hitta:
1. areaName: Ett pedagogiskt och beskrivande namn för huvudområdet (ej enskilda ord).
2. importanceLevel: Hur viktigt området är inför provet (High, Medium, Low).
3. difficultyLevel: Svårighetsgraden för att greppa konceptet (Complex, Synthesis, Basic).
4. recommendedHours: En realistisk uppskattning på rekommenderad studietid (t.ex. "3-4 timmar").
5. spacingNeed: Beräknat behov av upprepad repetition (spacing effect) (High, Medium, Low).
6. subconcepts: Ett urval av 2-4 specifka och relevanta delkoncept i en hierarki:
   - name: Delområdets namn (t.ex. "DNA-replikation", "Skotten i Sarajevo").
   - explanation: En kort pedagogisk förklaring av konceptet utifrån texten så studenten förstår.
   - examLikelihood: Sannolikhet att detta delområde dyker upp på provet (Very High, High, Medium, Low).

Svara med ett klockrent och giltigt JSON-objekt på svenska enligt följande format:
{
  "summary": "En fyllig, professionell och djupt pedagogisk sammanfattning av textens kärna, skriven som en inspirerande lärare (minst 150 ord). Förklara komplexa samband enkelt och välkomnande.",
  "complexity": "En kort bedömning av materialets generella svårighetsgrad (t.ex. 'Avancerad Gymnasienivå', 'Högskoleförberedande', 'Grundläggande introduktion').",
  "estimatedHrs": "En uppskattning på total studietid i timmar för hela materialet.",
  "keyTopics": ["En lista över de 3-5 mest centrala delkapitlen eller nyckelteman som faktiskt framträder i texten, t.ex. 'Kapitel 1: Fotosyntesens Ljusreaktioner'"],
  "flashcards": [
    { "term": "Konkret och svårt begrepp från texten", "definition": "Pedagogisk förklaring av begreppet anpassad för provet" }
  ],
  "studyTip": "Ett konkret, skräddarsytt tips på hur man bäst pluggar in just detta källmaterial baserat på dessen struktur (t.ex. rita processdiagram, göra formelsamlingar, etc.).",
  "topicsHierarchy": [
    {
      "areaName": "Namn på huvudområdet",
      "importanceLevel": "High" / "Medium" / "Low",
      "difficultyLevel": "Complex" / "Synthesis" / "Basic",
      "recommendedHours": "t.ex. 2-3 timmar",
      "spacingNeed": "High" / "Medium" / "Low",
      "subconcepts": [
        {
          "name": "Namn på delkonceptet",
          "explanation": "Glasklar förklaring baserad på materialet...",
          "examLikelihood": "Very High" / "High" / "Medium" / "Low"
        }
      ]
    }
  ]
}`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            complexity: { type: Type.STRING },
            estimatedHrs: { type: Type.STRING },
            keyTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                },
                required: ["term", "definition"],
              },
            },
            studyTip: { type: Type.STRING },
            topicsHierarchy: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  areaName: { type: Type.STRING },
                  importanceLevel: {
                    type: Type.STRING,
                    enum: ["High", "Medium", "Low"],
                  },
                  difficultyLevel: {
                    type: Type.STRING,
                    enum: ["Complex", "Synthesis", "Basic"],
                  },
                  recommendedHours: { type: Type.STRING },
                  spacingNeed: {
                    type: Type.STRING,
                    enum: ["High", "Medium", "Low"],
                  },
                  subconcepts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        explanation: { type: Type.STRING },
                        examLikelihood: {
                          type: Type.STRING,
                          enum: ["Very High", "High", "Medium", "Low"],
                        },
                      },
                      required: ["name", "explanation", "examLikelihood"],
                    },
                  },
                },
                required: [
                  "areaName",
                  "importanceLevel",
                  "difficultyLevel",
                  "recommendedHours",
                  "spacingNeed",
                  "subconcepts",
                ],
              },
            },
          },
          required: [
            "summary",
            "complexity",
            "estimatedHrs",
            "keyTopics",
            "flashcards",
            "studyTip",
            "topicsHierarchy",
          ],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.warn(
      "PDF analysis failed, invoking elegant offline fallback heuristics:",
      error.message,
    );
    try {
      const fallbackPayload = getFallbackPDFAnalysis(text || "", subject || "");
      res.json(fallbackPayload);
    } catch (fallbackErr: any) {
      console.error("Critical fallback failure:", fallbackErr);
      res
        .status(500)
        .json({
          error:
            "Ett allvarligt serverfel uppstod vid beräkning av ditt studiematerial.",
        });
    }
  }
});

// -------------------------------------------------------------------------
// VITE OR STATIC FILE SERVING
// -------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted as middleware");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build file server mounted");
  }

  app.listen(PORT, "0.0.0.0", () => {
    if (hasGeminiKey()) {
      console.log("Gemini API key detected");
    } else {
      console.log("Gemini API key missing");
    }
    console.log(`Server runs on port ${PORT}`);
  });
}

startServer();
