export type Verdict = {
  label: string;
  icon: string;
  title: string;
  message: string;
  color: string;
  box: string;
};

export function getVerdict(score: number): Verdict {
  if (score > 75) {
    return {
      label: "Strong match",
      icon: "🎉",
      title: "Apply for this job!",
      message:
        "Congratulations on this opportunity! Your CV is a strong match, and most of the time a CV like this has a good chance of getting an interview.",
      color: "#34d399",
      box: "border-emerald-400/40 bg-emerald-400/10",
    };
  }
  if (score >= 65) {
    return {
      label: "Good match",
      icon: "👍",
      title: "OK to apply",
      message:
        "This is a good match. Most of the time a CV like this has the ability to get an interview.",
      color: "#22d3ee",
      box: "border-cyan-400/40 bg-cyan-400/10",
    };
  }
  if (score >= 50) {
    return {
      label: "Fair match",
      icon: "🤔",
      title: "OK to apply, but selection is not certain",
      message:
        "You can apply, but we are not sure you will be selected. If you can complete a few of the suggestions below first, your chances will improve.",
      color: "#fbbf24",
      box: "border-amber-400/40 bg-amber-400/10",
    };
  }
  return {
    label: "Weak match",
    icon: "⚠️",
    title: "Better not to apply yet",
    message:
      "Your CV is not a close match right now, so it is better not to apply. Consider applying only if you can complete at least a few of the suggestions below.",
    color: "#fb7185",
    box: "border-rose-400/40 bg-rose-400/10",
  };
}

export default function VerdictBanner({ score }: { score: number }) {
  const v = getVerdict(score);
  return (
    <div className={`rounded-2xl border p-6 ${v.box}`}>
      <div className="flex items-start gap-4">
        <span className="text-4xl">{v.icon}</span>
        <div>
          <h2 className="text-xl font-bold" style={{ color: v.color }}>
            {v.title}
          </h2>
          <p className="mt-1 text-slate-200">{v.message}</p>
          <p className="mt-3 text-xs text-slate-500">
            This is an AI estimate to guide you, not a guarantee of any result.
          </p>
        </div>
      </div>
    </div>
  );
}