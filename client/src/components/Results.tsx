import type { Analysis } from "../types";
import ScoreRing from "./ScoreRing";

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs uppercase tracking-widest text-ink/50">
        <span>{label}</span><span>{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-line">
        <div className="h-1.5 rounded-full bg-coral" style={{ width: `${value}%`, transition: "width 1s ease" }} />
      </div>
    </div>
  );
}

function List({ title, items, dot }: { title: string; items: string[]; dot: string }) {
  return (
    <section className="rounded-2xl border border-line bg-panel p-6">
      <h3 className="mb-4 font-serif text-2xl">{title}</h3>
      <ul className="space-y-3 text-sm leading-relaxed text-ink/80">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Chips({ items, tone }: { items: string[]; tone: "good" | "bad" }) {
  if (!items.length) return <p className="text-sm text-ink/40">None found.</p>;
  const cls = tone === "good" ? "border-emerald-500/30 text-emerald-300" : "border-coral/40 text-coral";
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((k, i) => (
        <span key={i} className={`rounded-full border px-3 py-1 text-xs ${cls}`}>{k}</span>
      ))}
    </div>
  );
}

export default function Results({ a, onReset }: { a: Analysis; onReset: () => void }) {
  return (
    <div className="fade-in space-y-6">
      <section className="flex flex-col items-center gap-8 rounded-2xl border border-line bg-panel p-8 sm:flex-row">
        <ScoreRing score={a.score} />
        <div className="w-full">
          <p className="mb-5 text-ink/80 leading-relaxed">{a.summary}</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Bar label="Formatting" value={a.sections.formatting} />
            <Bar label="Impact" value={a.sections.impact} />
            <Bar label="Skills" value={a.sections.skills} />
            <Bar label="Clarity" value={a.sections.clarity} />
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <List title="Strengths" items={a.strengths} dot="bg-emerald-400" />
        <List title="Weaknesses" items={a.weaknesses} dot="bg-coral" />
      </div>

      <section className="rounded-2xl border border-line bg-panel p-6">
        <h3 className="mb-4 font-serif text-2xl">Keywords</h3>
        <p className="mb-2 text-xs uppercase tracking-widest text-ink/50">Matched</p>
        <Chips items={a.matchedKeywords} tone="good" />
        <p className="mb-2 mt-5 text-xs uppercase tracking-widest text-ink/50">Missing</p>
        <Chips items={a.missingKeywords} tone="bad" />
      </section>

      <section className="rounded-2xl border border-line bg-panel p-6">
        <h3 className="mb-4 font-serif text-2xl">What to change</h3>
        <ol className="space-y-5">
          {a.suggestions.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="font-serif text-2xl leading-none text-coral">{i + 1}</span>
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink/70">{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <button onClick={onReset} className="w-full rounded-xl border border-line py-3 text-sm text-ink/70 transition hover:border-coral hover:text-coral">
        Analyze another resume
      </button>
    </div>
  );
}
