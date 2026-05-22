"use client";

import type { SavedSvg } from "@/types";

interface SavedGalleryProps { items: SavedSvg[]; onDownload: (item: SavedSvg) => void; onDelete: (id: string) => void; onLoad: (item: SavedSvg) => void; onClearAll: () => void; }

export default function SavedGallery({ items, onDownload, onDelete, onLoad, onClearAll }: SavedGalleryProps) {
  if (items.length === 0) return null;

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">Saved ({items.length})</h4>
        <button onClick={onClearAll} className="text-xs text-gray-400 transition-colors hover:text-red-500">Clear all</button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="group relative rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm transition-all hover:border-[#4f44ff]/30 hover:shadow-md">
            <div onClick={() => onLoad(item)} className="mb-2 flex h-20 cursor-pointer items-center justify-center rounded-lg bg-gray-50 overflow-hidden" style={{ backgroundImage: "linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6), linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 75%, #f3f4f6 75%, #f3f4f6)", backgroundSize: "8px 8px", backgroundPosition: "0 0, 4px 4px" }}>
              <div className="max-h-full max-w-full overflow-hidden" dangerouslySetInnerHTML={{ __html: item.svg }} />
            </div>
            <p className="truncate text-xs font-medium text-gray-600">{item.name}</p>
            <p className="text-[10px] text-gray-400">{new Date(item.timestamp).toLocaleDateString()}</p>
            <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button onClick={() => onDownload(item)} className="rounded-lg bg-[#4f44ff] p-1.5 text-white hover:bg-[#3d33e0]" title="Download">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              </button>
              <button onClick={() => onDelete(item.id)} className="rounded-lg bg-red-100 p-1.5 text-red-500 hover:bg-red-200" title="Delete">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
