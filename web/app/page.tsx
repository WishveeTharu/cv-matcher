"use client";

import { useState } from "react";

type MatchResult = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5260";

export default function Home() {
  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleMatch() {
    setError("");
    setResult(null);

    if (!cvText.trim() || !jobText.trim()) {
      setError("Please paste both your CV and the job advert.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cvText, jobText }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setResult(await res.json());
    } catch {
      setError("Could not get a result. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  }

  const scoreColor =
    result && result.score >= 70
      ? "text-green-400"
      : result && result.score >= 40
      ? "text-yellow-400"
      : "text-red-400";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">AI CV Matcher</h1>
      <p className="mt-2 text-gray-400">
        Paste your CV and a job advert to see how well they match.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="font-medium">Your CV</span>
          <textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            rows={14}
            placeholder="Paste your CV text here..."
            className="rounded-lg border border-gray-700 bg-transparent p-3"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-medium">Job advert</span>
          <textarea
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            rows={14}
            placeholder="Paste the job description here..."
            className="rounded-lg border border-gray-700 bg-transparent p-3"
          />
        </label>
      </div>

      <button
        onClick={handleMatch}
        disabled={loading}
        className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-medium hover:bg-blue-500 disabled:opacity-50"
      >
        {loading ? "Matching..." : "Match my CV"}
      </button>

      {error && <p className="mt-4 text-red-400">{error}</p>}

      {result && (
        <section className="mt-10 space-y-6">
          <div>
            <p className="text-gray-400">Match score</p>
            <p className={`text-6xl font-bold ${scoreColor}`}>{result.score}%</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="mb-2 font-semibold">Matched skills</h2>
              <div className="flex flex-wrap gap-2">
                {result.matchedSkills.length === 0 && (
                  <span className="text-gray-400">None found</span>
                )}
                {result.matchedSkills.map((s) => (
                  <span key={s} className="rounded-full bg-green-900 px-3 py-1 text-sm">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-2 font-semibold">Missing skills</h2>
              <div className="flex flex-wrap gap-2">
                {result.missingSkills.length === 0 && (
                  <span className="text-gray-400">None, great!</span>
                )}
                {result.missingSkills.map((s) => (
                  <span key={s} className="rounded-full bg-red-900 px-3 py-1 text-sm">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-2 font-semibold">Suggestions</h2>
            <ul className="list-disc space-y-1 pl-5 text-gray-300">
              {result.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}