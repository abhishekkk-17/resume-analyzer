import { GoogleGenAI } from "@google/genai";
import { buildPrompt } from "./prompt.js";
import { normalizeAnalysis } from "./validate.js";
import { UserError } from "./extract.js";

// Tried in order. Set GEMINI_MODEL to force a specific one.
const MODEL_FALLBACKS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];
const MAX_ATTEMPTS = 5; // retries when Google says the model is busy
const REQUEST_TIMEOUT_MS = 30000; // give up on a silent model after 30 seconds

const isModelMissing = (err) =>
  err?.status === 404 || /not found|not supported|is not found/i.test(String(err?.message));

const isOverloaded = (err) =>
  err?.timedOut || [500, 502, 503, 504].includes(err?.status) || /overloaded|unavailable|high demand/i.test(String(err?.message));

const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error("Request timed out"), { timedOut: true })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function analyzeWithGemini({ resumeText, jobDescription }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new UserError("Server is missing GEMINI_API_KEY.", 500);

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(resumeText, jobDescription);
  const models = [...new Set([process.env.GEMINI_MODEL, ...MODEL_FALLBACKS].filter(Boolean))];

  let lastError;
  for (const model of models) {
    // Try each model twice if Google says it is overloaded, then move on to the next model.
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const res = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: { responseMimeType: "application/json", temperature: 0.3 },
          }),
          REQUEST_TIMEOUT_MS
        );
        const text = (res.text || "").replace(/^```json|```$/gm, "").trim();
        return normalizeAnalysis(JSON.parse(text));
      } catch (err) {
        lastError = err;
        console.error(`[gemini] model=${model} attempt=${attempt} status=${err?.status} timedOut=${!!err?.timedOut} message=${String(err?.message).slice(0, 300)}`);
        if (isModelMissing(err) || err?.timedOut) break; // try the next model
        if (isOverloaded(err)) {
          if (attempt < MAX_ATTEMPTS) await sleep(attempt * 2500);
          continue; // retry, then fall through to the next model
        }
        if (err?.status === 429) throw new UserError("AI is busy right now (rate limit). Try again in a minute.", 429);
        if (err?.status === 401 || err?.status === 403) throw new UserError("AI key was rejected. Check GEMINI_API_KEY.", 500);
        if (err instanceof SyntaxError) throw new UserError("AI returned an unreadable answer. Please try again.", 502);
        throw err;
      }
    }
  }
  if (isOverloaded(lastError)) {
    throw new UserError("The AI service is very busy right now. Please try again in a minute.", 503);
  }
  throw lastError;
}
