export interface StudySession {
  id: string;
  subject: string;
  materialText: string;
  examDate: string;
  studyDays: string[];
  hoursPerDay: string;
  priority: 'speed' | 'depth';
  plan: StudyPlan | null;
  summary: {
    text: string;
    keyPoints: string[];
    audioTranscript: string;
  } | null;
  flashcards: { term: string; definition: string }[] | null;
  quizzes: QuizQuestion[] | null;
  quizPerformance: { score: number; weaknesses: string[] }[];
  topicsHierarchy?: TopicHierarchyItem[];
  complexity?: string;
  estimatedHrs?: string;
  studyTip?: string;
}

export interface StudyPlan {
  subject: string;
  days: {
    day: number;
    title: string;
    topics: string[];
    priority: "High" | "Medium" | "Low";
    tasks: string[];
  }[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

// Helper to safely parse JSON responses, including raw HTML or plaintext from system errors/timeouts
async function parseResponseJson<T>(response: Response, defaultErrorMsg: string): Promise<T> {
  if (!response.ok) {
    let errorMsg = defaultErrorMsg;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        const body = await response.json();
        if (body && body.error) {
          errorMsg = body.error;
        }
      } catch (e) {
        // Ignored
      }
    } else {
      try {
        const text = await response.text();
        if (text && text.trim().startsWith("{")) {
          const body = JSON.parse(text);
          if (body && body.error) {
            errorMsg = body.error;
          }
        } else if (text && text.length < 300) {
          errorMsg = text.trim();
        }
      } catch (e) {
        // Ignored
      }
    }
    throw new Error(errorMsg);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await response.text();
    if (text && text.trim().startsWith("{")) {
      try {
        return JSON.parse(text);
      } catch (e) {
        // Continue
      }
    }
    throw new Error(`Server returned unexpected response type: ${contentType}`);
  }
  return response.json();
}

// -------------------------------------------------------------------------
// PROXY CLIENT FETCHERS
// -------------------------------------------------------------------------

export const generateStudyPlan = async (
  session: Partial<StudySession>
): Promise<StudyPlan> => {
  const response = await fetch("/api/gemini/generate-study-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(session),
  });
  return parseResponseJson<StudyPlan>(response, "Failed to generate study plan");
};

export const summarizeNotes = async (
  notes: string,
  subject: string,
  geminiTopics?: string[]
): Promise<StudySession["summary"]> => {
  const response = await fetch("/api/gemini/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ notes, subject, geminiTopics }),
  });
  return parseResponseJson<StudySession["summary"]>(response, "Failed to generate summary");
};

export const generateQuiz = async (
  materialText: string,
  geminiTopics?: string[]
): Promise<QuizQuestion[]> => {
  const response = await fetch("/api/gemini/generate-quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ materialText, geminiTopics }),
  });
  return parseResponseJson<QuizQuestion[]>(response, "Failed to generate quiz");
};

export const adjustStudyPlan = async (
  currentPlan: StudyPlan,
  weaknesses: string[]
): Promise<StudyPlan> => {
  const response = await fetch("/api/gemini/adjust-study-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPlan, weaknesses }),
  });
  return parseResponseJson<StudyPlan>(response, "Failed to adjust study plan");
};

export const askTutor = async (
  question: string,
  context: string,
  history: { role: 'user' | 'ai', content: string }[]
): Promise<string> => {
  const response = await fetch("/api/gemini/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, context, history }),
  });
  interface TutorResponse {
    text: string;
  }
  const data = await parseResponseJson<TutorResponse>(response, "Failed to chat with AI Tutor");
  return data.text;
};

export const generateFlashcards = async (
  materialText: string,
  geminiTopics?: string[]
): Promise<{ term: string; definition: string }[]> => {
  const response = await fetch("/api/gemini/generate-flashcards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ materialText, geminiTopics }),
  });
  return parseResponseJson<{ term: string; definition: string }[]>(response, "Failed to generate flashcards");
};

export const generateTTSAudio = async (text: string): Promise<string> => {
  const response = await fetch("/api/gemini/text-to-speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  interface AudioResponse {
    audio: string;
  }
  const data = await parseResponseJson<AudioResponse>(response, "Failed to generate speech audio");
  return data.audio;
};

export interface SubConcept {
  name: string;
  explanation: string;
  examLikelihood: 'Very High' | 'High' | 'Medium' | 'Low';
}

export interface TopicHierarchyItem {
  areaName: string;
  importanceLevel: 'High' | 'Medium' | 'Low';
  difficultyLevel: 'Complex' | 'Synthesis' | 'Basic';
  recommendedHours: string;
  spacingNeed: 'High' | 'Medium' | 'Low';
  subconcepts: SubConcept[];
}

export interface PDFAnalysisResult {
  summary: string;
  complexity: string;
  estimatedHrs: string;
  keyTopics: string[];
  flashcards: { term: string; definition: string }[];
  studyTip: string;
  topicsHierarchy: TopicHierarchyItem[];
}

export const analyzePDF = async (
  text: string,
  subject?: string
): Promise<PDFAnalysisResult> => {
  const response = await fetch("/api/gemini/analyze-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, subject }),
  });
  return parseResponseJson<PDFAnalysisResult>(response, "Failed to analyze PDF content");
};

export interface PodcastChapter {
  title: string;
  dialogue: string;
}

export interface PodcastResult {
  podcastTitle: string;
  description: string;
  hosts: string[];
  audioTranscript: string;
  script: string;
  chapters: PodcastChapter[];
}

export const generatePodcast = async (
  materialText: string,
  subject: string,
  geminiTopics?: string[]
): Promise<PodcastResult> => {
  const response = await fetch("/api/gemini/generate-podcast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ materialText, subject, geminiTopics }),
  });
  return parseResponseJson<PodcastResult>(response, "Failed to generate podcast");
};
