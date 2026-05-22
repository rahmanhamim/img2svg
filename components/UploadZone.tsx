"use client";

import { useCallback, useRef, useState } from "react";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  hasFile: boolean;
  fileName?: string;
}

export default function UploadZone({ onFileSelect, hasFile, fileName }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(true);
  }, []);
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
  }, []);
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) onFileSelect(files[0]);
  }, [onFileSelect]);
  const handleClick = () => fileInputRef.current?.click();
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) onFileSelect(files[0]);
  };

  if (hasFile && fileName) {
    return (
      <div onClick={handleClick} className="w-full cursor-pointer rounded-2xl border-2 border-dashed border-[#4f44ff]/20 bg-[#4f44ff]/[0.03] px-6 py-4 text-center transition-all hover:border-[#4f44ff]/40 hover:bg-[#4f44ff]/[0.06]">
        <p className="text-xs text-gray-400">Click to change image</p>
        <p className="mt-1 text-sm font-semibold text-gray-700">{fileName}</p>
        <input ref={fileInputRef} type="file" accept=".png,.jpg,.jpeg,.gif,.webp" onChange={handleFileChange} className="hidden" />
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={handleClick}
      className={`w-full cursor-pointer rounded-2xl border-2 border-dashed px-8 py-14 text-center transition-all ${
        isDragging ? "border-[#4f44ff] bg-[#4f44ff]/[0.06]" : "border-gray-200 bg-white hover:border-[#4f44ff]/30 hover:bg-[#4f44ff]/[0.02]"
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#4f44ff]/10">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4f44ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <div>
          <p className="text-base font-semibold text-gray-700">Drop your image here or click to browse</p>
          <p className="mt-1 text-sm text-gray-400">PNG, JPG, GIF, WebP (max 4 MB)</p>
        </div>
      </div>
      <input ref={fileInputRef} type="file" accept=".png,.jpg,.jpeg,.gif,.webp" onChange={handleFileChange} className="hidden" />
    </div>
  );
}
