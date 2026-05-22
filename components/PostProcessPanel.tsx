"use client";

import type { SvgPostProcessOptions } from "@/lib/svgPostProcess";

interface PostProcessPanelProps {
  postProcess: SvgPostProcessOptions;
  onChange: (postProcess: SvgPostProcessOptions) => void;
  disabled: boolean;
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <span className="text-xs tabular-nums text-gray-400">{value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full" />
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-1">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <button onClick={() => onChange(!checked)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? "bg-[#4f44ff]" : "bg-gray-200"}`}>
        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm ${checked ? "translate-x-[18px]" : "translate-x-[3px]"}`} />
      </button>
    </div>
  );
}

function SelectInput({ label, value, options, onChange }: { label: string; value: number; options: { value: number; label: string }[]; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <select value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full rounded-lg border border-gray-200 bg-[#f3f4f6] px-3 py-2 text-sm text-gray-800 transition-colors hover:border-[#4f44ff]/40 focus:border-[#4f44ff] focus:outline-none focus:ring-2 focus:ring-[#4f44ff]/15">
        {options.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
      </select>
    </div>
  );
}

const BG_TOLERANCE_OPTIONS = [
  { value: 10, label: "Strict (10)" }, { value: 20, label: "20" }, { value: 30, label: "Normal (30)" },
  { value: 50, label: "50" }, { value: 80, label: "Loose (80)" }, { value: 120, label: "Very Loose (120)" },
];

const SIMPLIFY_OPTIONS = [
  { value: 0, label: "Off" }, { value: 1, label: "Light" }, { value: 2, label: "Medium" },
  { value: 3, label: "Strong" }, { value: 5, label: "Very Strong" }, { value: 8, label: "Max" },
];

export default function PostProcessPanel({ postProcess, onChange, disabled }: PostProcessPanelProps) {
  const update = (patch: Partial<SvgPostProcessOptions>) => onChange({ ...postProcess, ...patch });

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">Post-Processing</h4>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SelectInput label="Style Mode"
          value={postProcess.styleMode === "fill" ? 0 : postProcess.styleMode === "stroke" ? 1 : 2}
          options={[{ value: 0, label: "Fill (shapes)" }, { value: 1, label: "Stroke Only" }, { value: 2, label: "Fill + Stroke" }]}
          onChange={(v) => update({ styleMode: v === 0 ? "fill" : v === 1 ? "stroke" : "both" })}
        />

        {(postProcess.styleMode === "stroke" || postProcess.styleMode === "both") && (
          <>
            <Slider label="Stroke Width" value={postProcess.strokeWidth} min={0.5} max={10} step={0.5} onChange={(v) => update({ strokeWidth: v })} />
            <div className="flex items-center justify-between self-end pb-1">
              <label className="text-xs font-medium text-gray-600">Stroke Color</label>
              <input type="color" value={postProcess.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} className="h-7 w-8 cursor-pointer rounded border border-gray-200" />
            </div>
          </>
        )}

        <Toggle label="Remove Background" checked={postProcess.removeBackground} onChange={(v) => update({ removeBackground: v })} />
        {postProcess.removeBackground && (
          <>
            <SelectInput label="Target Color" value={postProcess.bgTarget === "white" ? 0 : postProcess.bgTarget === "black" ? 1 : 2}
              options={[{ value: 0, label: "White / Light" }, { value: 1, label: "Black / Dark" }, { value: 2, label: "Auto-detect" }]}
              onChange={(v) => update({ bgTarget: v === 0 ? "white" : v === 1 ? "black" : "dominant" })}
            />
            <SelectInput label="Tolerance" value={postProcess.backgroundTolerance} options={BG_TOLERANCE_OPTIONS} onChange={(v) => update({ backgroundTolerance: v })} />
          </>
        )}
        <Toggle label="Remove Border" checked={postProcess.removeBorder} onChange={(v) => update({ removeBorder: v })} />
        <SelectInput label="Simplify Paths" value={postProcess.simplifyLevel} options={SIMPLIFY_OPTIONS} onChange={(v) => update({ simplifyLevel: v })} />
        <Toggle label="Invert Colors" checked={postProcess.invertColors} onChange={(v) => update({ invertColors: v })} />
        <div className="flex items-center justify-between self-end pb-1">
          <label className="text-xs font-medium text-gray-600">Bg Color</label>
          <input type="color" value={postProcess.backgroundColor} onChange={(e) => update({ backgroundColor: e.target.value })} className="h-7 w-8 cursor-pointer rounded border border-gray-200" disabled={disabled} />
        </div>
      </div>
    </div>
  );
}
