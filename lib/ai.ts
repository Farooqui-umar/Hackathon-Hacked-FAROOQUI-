import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export type QuizResult = QuizQuestion[];
export type FlashcardResult = Flashcard[];

// ─────────────────────────────────────────────────────────────────────────────
// System prompts
// ─────────────────────────────────────────────────────────────────────────────

const QUIZ_SYSTEM_PROMPT = `You are a strict JSON-only API that generates multiple-choice quiz questions.

RULES (ABSOLUTE — NEVER BREAK THESE):
1. Output ONLY a raw JSON array. No markdown, no code fences, no explanation, no extra keys, no comments.
2. The array must contain EXACTLY {count} objects — no more, no fewer.
3. Every object must have exactly these keys:
   - "question": a clear, specific question string
   - "options": an array of EXACTLY 4 strings, each prefixed "A. ", "B. ", "C. ", "D. " respectively
   - "correctIndex": an integer 0, 1, 2, or 3 (0 = A, 1 = B, 2 = C, 3 = D)
   - "explanation": a 1-2 sentence explanation of why the correct answer is right
4. Questions must be high quality, directly based on the provided notes.
5. Do NOT repeat questions. Make them varied and test different concepts.
6. Output must be valid, parseable JSON — nothing else.

Example of a SINGLE valid object:
{"question":"What organelle produces ATP?","options":["A. Nucleus","B. Ribosome","C. Mitochondria","D. Golgi body"],"correctIndex":2,"explanation":"The mitochondria generates ATP through cellular respiration, earning the name 'powerhouse of the cell'."}

Your entire response must be a JSON array of {count} such objects. START your response with [ and END with ].`;

const FLASHCARD_SYSTEM_PROMPT = `You are a strict JSON-only API that generates study flashcards.

RULES (ABSOLUTE — NEVER BREAK THESE):
1. Output ONLY a raw JSON array. No markdown, no code fences, no explanation, no extra keys, no comments.
2. The array must contain EXACTLY {count} objects — no more, no fewer.
3. Every object must have exactly these keys:
   - "front": a concise question or concept (max 20 words)
   - "back": a clear, accurate answer or definition (max 50 words)
4. Cards must be high quality, directly based on the provided notes.
5. Do NOT repeat concepts. Cover a diverse range of topics from the notes.
6. Output must be valid, parseable JSON — nothing else.

Example of a SINGLE valid object:
{"front":"What is mitosis?","back":"Mitosis is cell division that produces two genetically identical daughter cells, used for growth and tissue repair."}

Your entire response must be a JSON array of {count} such objects. START your response with [ and END with ].`;

// ─────────────────────────────────────────────────────────────────────────────
// Main function
// ─────────────────────────────────────────────────────────────────────────────

export async function generateQuizOrFlashcard(
  notes: string,
  mode: "quiz" | "flashcard",
  count: number = 10
): Promise<QuizResult | FlashcardResult> {
  const systemPrompt = (
    mode === "quiz" ? QUIZ_SYSTEM_PROMPT : FLASHCARD_SYSTEM_PROMPT
  ).replaceAll("{count}", String(count));

  const userMessage = `Generate exactly ${count} high-quality ${
    mode === "quiz" ? "multiple-choice quiz questions" : "flashcards"
  } based on the following notes. Remember: output ONLY the JSON array, nothing else.\n\nNOTES:\n${notes.trim()}`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
    temperature: 0.5,
    max_tokens: 4096,
  });

  const raw = completion.choices[0]?.message?.content ?? "";

  // The json_object format may return {"questions":[...]} or {"flashcards":[...]}
  // We robustly extract the array regardless of wrapping key.
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Groq returned invalid JSON: ${raw.slice(0, 200)}`);
  }

  // If the model wrapped the array in an object, unwrap it
  if (Array.isArray(parsed)) {
    return parsed as QuizResult | FlashcardResult;
  }

  if (typeof parsed === "object" && parsed !== null) {
    const values = Object.values(parsed);
    const arr = values.find((v) => Array.isArray(v));
    if (arr) return arr as QuizResult | FlashcardResult;
  }

  throw new Error(`Groq response did not contain an array: ${raw.slice(0, 200)}`);
}
