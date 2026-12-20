import { getVerdict } from "./Verdict";

export default function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.min(Math.max(score, 0), 100);
  const offset = circumference - (safe / 100) * circumference;
  // const color = safe >= 70 ? "#34d399" : safe >= 40 ? "#fbbf24" : "#fb7185";
  // const label = safe >= 70 ? "Strong match" : safe >= 40 ? "Partial match" : "Weak match";
  const { color, label } = getVerdict(safe);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
          <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-4xl font-extrabold text-white">
          {safe}%
        </div>
      </div>
      <p className="mt-2 font-semibold" style={{ color }}>
        {label}
      </p>
    </div>
  );
}