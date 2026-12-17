const clamp = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const strings = (arr, max) =>
  (Array.isArray(arr) ? arr : [])
    .map((x) => String(x ?? "").trim())
    .filter(Boolean)
    .slice(0, max);

/** Makes sure the AI's answer has the exact shape the UI expects. */
export function normalizeAnalysis(raw) {
  if (!raw || typeof raw !== "object") throw new Error("AI returned an invalid response");
  const s = raw.sections || {};
  return {
    score: clamp(raw.score),
    summary: String(raw.summary || "").trim(),
    strengths: strings(raw.strengths, 6),
    weaknesses: strings(raw.weaknesses, 6),
    matchedKeywords: strings(raw.matchedKeywords, 25),
    missingKeywords: strings(raw.missingKeywords, 25),
    suggestions: (Array.isArray(raw.suggestions) ? raw.suggestions : [])
      .map((x) => ({ title: String(x?.title || "").trim(), detail: String(x?.detail || "").trim() }))
      .filter((x) => x.title || x.detail)
      .slice(0, 8),
    sections: {
      formatting: clamp(s.formatting),
      impact: clamp(s.impact),
      skills: clamp(s.skills),
      clarity: clamp(s.clarity),
    },
  };
}
