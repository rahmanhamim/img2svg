"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConversionOptions } from "@/types";
import type { SvgPostProcessOptions } from "@/lib/svgPostProcess";
import { defaultOptions } from "@/lib/tracer";
import { useImageConverter } from "@/hooks/useImageConverter";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import UploadZone from "@/components/UploadZone";
import FilterPanel from "@/components/FilterPanel";
import PostProcessPanel from "@/components/PostProcessPanel";
import PreviewPanel from "@/components/PreviewPanel";
import ActionBar from "@/components/ActionBar";
import SavedGallery from "@/components/SavedGallery";
import type { SavedSvg } from "@/types";

const defaultPostProcess: SvgPostProcessOptions = {
  strokeColor: "#000000",
  strokeWidth: 1.5,
  styleMode: "stroke",
  backgroundColor: "transparent",
  removeBackground: true,
  removeBorder: true,
  invertColors: false,
  backgroundTolerance: 30,
  bgTarget: "white",
  simplifyLevel: 1,
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [options, setOptions] = useState<ConversionOptions>(defaultOptions);
  const [postProcess, setPostProcess] =
    useState<SvgPostProcessOptions>(defaultPostProcess);
  const [svgString, conversionState, error, convert, reset] =
    useImageConverter();
  const { savedItems, saveSvg, deleteSvg, clearAll } = useLocalStorage();
  const fileRef = useRef<File | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fileRef.current = file;
  }, [file]);

  useEffect(() => {
    if (!fileRef.current) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      convert(fileRef.current!, postProcess, options);
    }, 150);
  }, [options, postProcess]);

  const handleFileSelect = useCallback(
    (selectedFile: File) => {
      const url = URL.createObjectURL(selectedFile);
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      setFile(selectedFile);
      setOriginalUrl(url);
      reset();
      convert(selectedFile, postProcess, options);
    },
    [originalUrl, reset, convert, postProcess, options],
  );

  const handleRegenerate = useCallback(() => {
    if (!file) return;
    convert(file, postProcess, options);
  }, [file, convert, postProcess, options]);

  const handleSave = useCallback(() => {
    if (!svgString) return;
    const name = file?.name || "untitled.svg";
    saveSvg(name, svgString);
  }, [svgString, file, saveSvg]);

  const handleDownloadSaved = useCallback((item: SavedSvg) => {
    const blob = new Blob([item.svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.name.endsWith(".svg") ? item.name : `${item.name}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const handleLoadSaved = useCallback(() => {
    reset();
    setFile(null);
    setOriginalUrl(null);
  }, [reset]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fb]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold tracking-tight text-gray-900">
              <span className="text-[#4f44ff]">SVG</span> Converter
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 gap-0 px-6 py-6">
        {/* Left column */}
        <div className="flex min-w-0 flex-1 flex-col gap-5 pr-0 lg:pr-8">
          <UploadZone
            onFileSelect={handleFileSelect}
            hasFile={!!file}
            fileName={file?.name}
          />

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <PreviewPanel
            originalUrl={originalUrl}
            originalName={file?.name || null}
            svgString={svgString}
            loading={conversionState === "loading"}
          />

          {file && (
            <PostProcessPanel
              postProcess={postProcess}
              onChange={setPostProcess}
              disabled={conversionState === "loading"}
            />
          )}

          <ActionBar
            svgString={svgString}
            fileName={file?.name || null}
            onSave={handleSave}
            onRegenerate={handleRegenerate}
            disabled={conversionState === "loading"}
          />

          <div className="lg:hidden">
            <SavedGallery
              items={savedItems}
              onDownload={handleDownloadSaved}
              onDelete={deleteSvg}
              onLoad={handleLoadSaved}
              onClearAll={clearAll}
            />
          </div>
        </div>

        {/* Right column: Filters */}
        <div className="hidden w-[340px] shrink-0 flex-col gap-5 lg:flex xl:w-[380px]">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            {file ? (
              <FilterPanel
                options={options}
                onOptionsChange={setOptions}
                disabled={conversionState === "loading"}
              />
            ) : (
              <div className="py-16 text-center text-sm text-gray-400">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#4f44ff]/10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#4f44ff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </div>
                <p className="font-medium text-gray-500">No image loaded</p>
                <p className="mt-1 text-gray-400">
                  Upload an image to adjust settings
                </p>
              </div>
            )}
          </div>

          <SavedGallery
            items={savedItems}
            onDownload={handleDownloadSaved}
            onDelete={deleteSvg}
            onLoad={handleLoadSaved}
            onClearAll={clearAll}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-5 text-center text-xs text-gray-400">
        Built with Next.js &middot; Image tracing powered by imagetracerjs
        &middot; Output SVGs are clean vector paths, compatible with Remotion
      </footer>
    </div>
  );
}
