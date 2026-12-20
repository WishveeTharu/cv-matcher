"use client";

import { useRef, useState } from "react";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  onError: (message: string) => void;
};

const ALLOWED = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const MAX_MB = 5;

export default function FileDropZone({ file, onChange, onError }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function accept(f: File | undefined) {
    if (!f) return;
    if (!ALLOWED.includes(f.type)) {
      onError("Please choose a PDF, PNG, JPG or WebP file.");
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      onError(`That file is larger than ${MAX_MB} MB.`);
      return;
    }
    onChange(f);
  }

  if (file) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{file.type === "application/pdf" ? "📄" : "🖼️"}</span>
          <div>
            <p className="font-medium text-white">{file.name}</p>
            <p className="text-sm text-slate-400">{(file.size / 1024).toFixed(0)} KB</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="rounded-lg px-3 py-1 text-sm text-rose-300 hover:bg-rose-400/10"
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        accept(e.dataTransfer.files[0]);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
        dragging
          ? "border-fuchsia-400 bg-fuchsia-400/10"
          : "border-white/20 hover:border-indigo-400 hover:bg-white/5"
      }`}
    >
      <span className="text-4xl">☁️</span>
      <p className="mt-2 font-medium text-white">Drag and drop, or click to browse</p>
      <p className="text-sm text-slate-400">PDF, PNG, JPG or WebP, up to {MAX_MB} MB</p>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}