export default function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const label = score >= 80 ? "Strong" : score >= 60 ? "Good start" : score >= 40 ? "Needs work" : "Major gaps";
  return (
    <div className="relative h-40 w-40 shrink-0" role="img" aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#1E1E1E" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={r} fill="none" stroke="#E8845C" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * score) / 100}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-5xl leading-none">{score}</span>
        <span className="mt-1 text-xs uppercase tracking-widest text-ink/50">{label}</span>
      </div>
    </div>
  );
}
