"use client";

import { useMemo } from "react";
import { svgToDataUrl } from "@/lib/svgPostProcess";

interface PreviewPanelProps {
  originalUrl: string | null;
  originalName: string | null;
  svgString: string | null;
  loading: boolean;
}

export default function PreviewPanel({ originalUrl, originalName, svgString, loading }: PreviewPanelProps) {
  const svgDataUrl = useMemo(() => (svgString ? svgToDataUrl(svgString) : null), [svgString]);
  if (!originalUrl && !svgString && !loading) return null;

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h4 className="mb-3 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">Original</h4>
          <div className="flex items-center justify-center rounded-xl bg-gray-100/50 p-3 min-h-[220px]">
            {originalUrl ? (
              <img src={originalUrl} alt={originalName || "Original"} className="max-h-[350px] max-w-full object-contain rounded-lg" />
            ) : (
              <p className="text-sm text-gray-400">No image loaded</p>
            )}
          </div>
          {originalName && <p className="mt-2 text-center text-xs text-gray-400 truncate">{originalName}</p>}
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h4 className="mb-3 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">SVG Result</h4>
          <div className="flex items-center justify-center rounded-xl p-3 min-h-[220px]" style={{ backgroundImage: "linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6), linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6)", backgroundSize: "12px 12px", backgroundPosition: "0 0, 6px 6px" }}>
            {loading ? (
              <div className="flex flex-col items-center gap-3">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#4f44ff] border-t-transparent" />
                <p className="text-sm text-gray-400">Converting...</p>
              </div>
            ) : svgDataUrl ? (
              <img src={svgDataUrl} alt="SVG result" className="max-h-[350px] max-w-full object-contain" />
            ) : (
              <p className="text-sm text-gray-400">No SVG generated yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
