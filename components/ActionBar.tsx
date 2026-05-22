"use client";

import { useCallback, useState } from "react";

interface ActionBarProps { svgString: string | null; fileName: string | null; onSave: () => void; onRegenerate: () => void; disabled: boolean; }

export default function ActionBar({ svgString, fileName, onSave, onRegenerate, disabled }: ActionBarProps) {
  const [copied, setCopied] = useState(false);
  const handleDownload = useCallback(() => {
    if (!svgString) return;
    const base = fileName?.replace(/\.[^.]+$/, "") || "image";
    const blob = new Blob([svgString], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${base}.svg`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  }, [svgString, fileName]);
  const handleCopy = useCallback(async () => {
    if (!svgString) return;
    try { await navigator.clipboard.writeText(svgString); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }, [svgString]);
  if (!svgString) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <button onClick={handleDownload} disabled={disabled} className="rounded-xl bg-[#4f44ff] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#3d33e0] hover:shadow-lg hover:shadow-[#4f44ff]/20 active:scale-[0.97] disabled:opacity-40">
        Download SVG
      </button>
      <button onClick={handleCopy} disabled={disabled} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-[0.97] disabled:opacity-40">
        {copied ? "Copied!" : "Copy SVG"}
      </button>
      <button onClick={onSave} disabled={disabled} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-[0.97] disabled:opacity-40">
        Save to Gallery
      </button>
      <button onClick={onRegenerate} disabled={disabled} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-500 transition-all hover:text-gray-700 active:scale-[0.97] disabled:opacity-40">
        Regenerate
      </button>
    </div>
  );
}
