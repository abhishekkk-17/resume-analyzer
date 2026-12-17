import type { AnalyzeResponse } from "./types";

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5002";

export async function analyzeResume(file: File, jobDescription: string): Promise<AnalyzeResponse> {
  const body = new FormData();
  body.append("resume", file);
  if (jobDescription.trim()) body.append("jobDescription", jobDescription.trim());

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/analyze`, { method: "POST", body });
  } catch {
    throw new Error("Cannot reach the server. If it was idle, wait a minute and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as AnalyzeResponse;
}
