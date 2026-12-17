export interface Suggestion { title: string; detail: string }

export interface Analysis {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: Suggestion[];
  sections: { formatting: number; impact: number; skills: number; clarity: number };
}

export interface AnalyzeResponse {
  analysis: Analysis;
  meta: { characters: number; hasJobDescription: boolean };
}
