import { useRef, useState } from "react";
import { analyzeResume } from "./api";
import type { AnalyzeResponse } from "./types";
import Results from "./components/Results";

const MAX_MB = 5;
const OK_EXT = [".pdf", ".docx", ".txt"];

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function pick(f: File | undefined) {
    setError("");
    if (!f) return;
    if (!OK_EXT.some((e) => f.name.toLowerCase().endsWith(e))) return setError("Please choose a PDF, DOCX or TXT file.");
    if (f.size > MAX_MB * 1024 * 1024) return setError(`File is too large (max ${MAX_MB} MB).`);
    setFile(f);
  }

  async function submit() {
    if (!file) return setError("Choose your resume first.");
    setLoading(true);
    setError("");
    try {
      setResult(await analyzeResume(file, jd));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setFile(null);
    setJd("");
    setError("");
  }

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-12">
      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-coral">● AI resume feedback</p>
        <h1 className="font-serif text-5xl leading-tight sm:text-6xl">
          Resume <em className="text-coral">Analyzer</em>
        </h1>
        <p className="mt-4 max-w-xl text-ink/60">
          Upload your resume and get a score, missing keywords and specific edits. Add a job description to check how well you fit it.
        </p>
      </header>

      {result ? (
        <Results a={result.analysis} onReset={reset} />
      ) : (
        <div className="space-y-5">
          <div
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
            role="button" tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
            className={`cursor-pointer rounded-2xl border border-dashed p-10 text-center transition ${drag ? "border-coral bg-coral/5" : "border-line bg-panel hover:border-coral/60"}`}
          >
            <input ref={input} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            {file ? (
              <>
                <p className="font-medium">{file.name}</p>
                <p className="mt-1 text-xs text-ink/50">{(file.size / 1024).toFixed(0)} KB · click to change</p>
              </>
            ) : (
              <>
                <p className="font-serif text-2xl">Drop your resume here</p>
                <p className="mt-2 text-sm text-ink/50">or click to browse · PDF, DOCX or TXT · max {MAX_MB} MB</p>
              </>
            )}
          </div>

          <div>
            <label htmlFor="jd" className="mb-2 block text-xs uppercase tracking-widest text-ink/50">
              Job description <span className="normal-case tracking-normal text-ink/30">(optional)</span>
            </label>
            <textarea
              id="jd" value={jd} onChange={(e) => setJd(e.target.value)} rows={5} maxLength={6000}
              placeholder="Paste the job posting here to see how well your resume matches it…"
              className="w-full rounded-xl border border-line bg-panel p-4 text-sm outline-none transition placeholder:text-ink/30 focus:border-coral"
            />
          </div>

          {error && <p role="alert" className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-coral">{error}</p>}

          <button
            onClick={submit} disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-coral py-4 font-medium text-black transition hover:brightness-110 disabled:opacity-60"
          >
            {loading && <span className="spin h-4 w-4 rounded-full border-2 border-black/30 border-t-black" />}
            {loading ? "Analyzing… this can take up to a minute" : "Analyze my resume"}
          </button>
          <p className="text-center text-xs text-ink/30">Your file is read once to generate the feedback and is not stored.</p>
        </div>
      )}
    </div>
  );
}
