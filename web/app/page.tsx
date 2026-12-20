"use client";

import { useState } from "react";
import FileDropZone from "../components/FileDropZone";
import ScoreRing from "../components/ScoreRing";
import VerdictBanner from "../components/Verdict";

type MatchResult = {
  score: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
};

type Mode = "file" | "text";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5260";

function ModeTabs({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="mb-4 inline-flex rounded-full bg-white/5 p-1 text-sm">
      {(["file", "text"] as Mode[]).map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => onChange(m)}
          className={`rounded-full px-4 py-1.5 font-medium transition ${mode === m
            ? "bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow"
            : "text-slate-300 hover:text-white"
            }`}
        >
          {m === "file" ? "Upload file" : "Paste text"}
        </button>
      ))}
    </div>
  );
}

type Lang = "en" | "si";

function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const options: [Lang, string][] = [
    ["en", "English"],
    ["si", "සිංහල"],
  ];
  return (
    <div className="mb-4 inline-flex rounded-full bg-white/5 p-1 text-sm">
      {options.map(([value, label]) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={`rounded-full px-4 py-1.5 font-medium transition ${lang === value
            ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow"
            : "text-slate-300 hover:text-white"
            }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const card = "rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur";

export default function Home() {
  const [cvMode, setCvMode] = useState<Mode>("file");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState("");
  const [jobMode, setJobMode] = useState<Mode>("file");
  const [jobFile, setJobFile] = useState<File | null>(null);
  const [jobText, setJobText] = useState("");
  const [jobLang, setJobLang] = useState<Lang>("en");

  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleMatch() {
    setError("");
    setResult(null);

    const hasCv = cvMode === "file" ? !!cvFile : !!cvText.trim();
    const hasJob = jobMode === "file" ? !!jobFile : !!jobText.trim();
    if (!hasCv || !hasJob) {
      setError("Please add both your CV and the job advert.");
      return;
    }

    const form = new FormData();
    if (cvMode === "file" && cvFile) form.append("CvFile", cvFile);
    if (cvMode === "text") form.append("CvText", cvText);
    if (jobMode === "file" && jobFile) form.append("JobFile", jobFile);
    if (jobMode === "text") form.append("JobText", jobText);
    form.append("JobLanguage", jobLang);

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/match`, { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong. Please try again.");
      }
      setResult(await res.json());
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "Could not reach the server. Check that the API is running."
          : e instanceof Error
            ? e.message
            : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <header className="text-center">
        <span className="rounded-full border border-indigo-400/40 bg-indigo-400/10 px-4 py-1 text-sm text-indigo-200">
          ✨ Powered by AI
        </span>
        <h1 className="mt-4 bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-4xl font-extrabold text-transparent md:text-6xl">
          AI CV Matcher
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
          Upload your CV and a job advert. Get your match score, the skills you are missing and
          tips to improve your CV.
        </p>
      </header>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className={card}>
          <h2 className="mb-4 text-xl font-bold text-white">1. Your CV</h2>
          <ModeTabs mode={cvMode} onChange={setCvMode} />
          {cvMode === "file" ? (
            <FileDropZone file={cvFile} onChange={setCvFile} onError={setError} />
          ) : (
            <textarea
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              rows={9}
              placeholder="Paste your CV text here..."
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-400"
            />
          )}
        </section>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold text-white">2. Job Advert</h2>
          <div className="flex flex-wrap items-start gap-x-4">
            <ModeTabs mode={jobMode} onChange={setJobMode} />
            <LangToggle lang={jobLang} onChange={setJobLang} />
          </div>
          {jobLang === "si" && (
            <p className="mb-3 text-xs text-slate-400">
              Sinhala adverts are supported. For best results use clear Unicode text or a sharp screenshot.
            </p>
          )}
          {jobMode === "file" ? (
            <FileDropZone file={jobFile} onChange={setJobFile} onError={setError} />
          ) : (
            <textarea
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              rows={9}
              placeholder={
                jobLang === "si"
                  ? "රැකියා දැන්වීම මෙහි අලවන්න..."
                  : "Paste the job description here..."
              }
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-slate-100 placeholder-slate-500 outline-none focus:border-fuchsia-400"
            />
          )}
        </section>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <button
          onClick={handleMatch}
          disabled={loading}
          className="flex items-center gap-3 rounded-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-500 px-10 py-4 text-lg font-bold text-white shadow-lg shadow-fuchsia-500/20 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
        >
          {loading && (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {loading ? "Analysing..." : "Match my CV"}
        </button>
        {error && (
          <p className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-4 py-2 text-rose-200">
            {error}
          </p>
        )}
        <p className="max-w-xl text-center text-xs text-slate-500">
          Your files are sent to Google Gemini for analysis and are not stored by this app. Do not
          upload anything you are not comfortable sharing.
        </p>
      </div>

      {result && (
        <section className="mt-10 space-y-6">
          <div className={`${card} flex flex-col items-center gap-6 md:flex-row`}>
            <ScoreRing score={result.score} />
            <div>
              <h2 className="text-xl font-bold text-white">Summary</h2>
              <p className="mt-2 text-slate-300">{result.summary}</p>
            </div>
          </div>

          <VerdictBanner score={result.score} />

          <div className="grid gap-6 md:grid-cols-2">
            <div className={card}>
              <h2 className="mb-3 text-lg font-bold text-emerald-300">✅ Matched skills</h2>
              <div className="flex flex-wrap gap-2">
                {result.matchedSkills.length === 0 && <span className="text-slate-400">None found</span>}
                {result.matchedSkills.map((s) => (
                  <span key={s} className="rounded-full bg-emerald-400/15 px-3 py-1 text-sm text-emerald-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className={card}>
              <h2 className="mb-3 text-lg font-bold text-rose-300">⚠️ Missing skills</h2>
              <div className="flex flex-wrap gap-2">
                {result.missingSkills.length === 0 && <span className="text-slate-400">None, great!</span>}
                {result.missingSkills.map((s) => (
                  <span key={s} className="rounded-full bg-rose-400/15 px-3 py-1 text-sm text-rose-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={card}>
            <h2 className="mb-3 text-lg font-bold text-cyan-300">💡 Suggestions</h2>
            <ul className="space-y-2">
              {result.suggestions.map((s, i) => (
                <li key={i} className="rounded-lg bg-white/5 p-3 text-slate-200">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}