"use client";

import type { ConversionOptions } from "@/types";

interface FilterPanelProps {
  options: ConversionOptions;
  onOptionsChange: (options: ConversionOptions) => void;
  disabled: boolean;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <span className="text-xs tabular-nums text-gray-400">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full disabled:opacity-40"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <button
        onClick={() => onChange(!checked)}
        disabled={disabled}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-40 ${
          checked ? "bg-[#4f44ff]" : "bg-gray-200"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm ${
            checked ? "translate-x-[18px]" : "translate-x-[3px]"
          }`}
        />
      </button>
    </div>
  );
}

function SelectInput({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  options: { value: number; label: string }[];
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full rounded-lg border border-gray-200 bg-[#f3f4f6] px-3 py-2 text-sm text-gray-800 transition-colors disabled:opacity-40 hover:border-[#4f44ff]/40 focus:border-[#4f44ff] focus:outline-none focus:ring-2 focus:ring-[#4f44ff]/15"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const COLOR_COUNTS = [
  { value: 2, label: "2 colors" },
  { value: 4, label: "4 colors" },
  { value: 8, label: "8 colors" },
  { value: 16, label: "16 colors" },
  { value: 32, label: "32 colors" },
  { value: 64, label: "64 colors" },
  { value: 128, label: "128 colors" },
  { value: 256, label: "256 colors" },
];

const SAMPLING_MODES = [
  { value: 0, label: "Disabled" },
  { value: 1, label: "Random" },
  { value: 2, label: "Deterministic" },
];

const SCALE_OPTIONS = [
  { value: 1, label: "1x" },
  { value: 2, label: "2x" },
  { value: 4, label: "4x" },
];

const FILTER_PRESETS = [
  {
    value: "default",
    label: "Default",
    opts: { numberofcolors: 16, colorsampling: 2, ltres: 1, qtres: 1, pathomit: 12, rightangleenhance: true, blurradius: 0, blurdelta: 20, scale: 1, strokewidth: 0, linefilter: false },
  },
  { value: "posterize", label: "Posterize", opts: { numberofcolors: 4, colorsampling: 0, ltres: 1, qtres: 1, pathomit: 12, rightangleenhance: true, blurradius: 5, blurdelta: 64, scale: 1, strokewidth: 0, linefilter: false } },
  { value: "sharp", label: "Sharp", opts: { numberofcolors: 16, colorsampling: 2, ltres: 1, qtres: 0.01, pathomit: 12, rightangleenhance: true, blurradius: 0, blurdelta: 20, scale: 1, strokewidth: 0, linefilter: false } },
  { value: "smooth", label: "Smooth", opts: { numberofcolors: 16, colorsampling: 2, ltres: 1, qtres: 1, pathomit: 12, rightangleenhance: true, blurradius: 5, blurdelta: 64, scale: 1, strokewidth: 0, linefilter: false } },
  { value: "detailed", label: "Detailed", opts: { numberofcolors: 64, colorsampling: 2, ltres: 0.5, qtres: 0.5, pathomit: 0, rightangleenhance: true, blurradius: 0, blurdelta: 20, scale: 2, strokewidth: 0, linefilter: false } },
  { value: "curvy", label: "Curvy", opts: { numberofcolors: 16, colorsampling: 2, ltres: 0.01, qtres: 1, pathomit: 12, rightangleenhance: false, blurradius: 0, blurdelta: 20, scale: 1, strokewidth: 0, linefilter: true } },
];

const BACKGROUND_TOLERANCE_OPTIONS = [
  { value: 10, label: "Strict (10)" },
  { value: 20, label: "20" },
  { value: 30, label: "Normal (30)" },
  { value: 50, label: "50" },
  { value: 80, label: "Loose (80)" },
  { value: 120, label: "Very Loose (120)" },
];

export default function FilterPanel({
  options,
  onOptionsChange,
  disabled,
}: FilterPanelProps) {
  const update = (patch: Partial<ConversionOptions>) => {
    onOptionsChange({ ...options, ...patch });
  };

  return (
    <div className="w-full space-y-6">
      {/* Preset */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-500">Filter Preset</label>
        <select
          onChange={(e) => {
            const preset = FILTER_PRESETS.find((p) => p.value === e.target.value);
            if (preset) onOptionsChange({ ...options, ...preset.opts });
          }}
          disabled={disabled}
          className="w-full rounded-lg border border-gray-200 bg-[#f3f4f6] px-3 py-2 text-sm text-gray-800 transition-colors disabled:opacity-40 hover:border-[#4f44ff]/40 focus:border-[#4f44ff] focus:outline-none focus:ring-2 focus:ring-[#4f44ff]/15"
        >
          <option value="">Custom</option>
          {FILTER_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>

      {/* Tracing */}
      <div className="border-t border-gray-100 pt-5">
        <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">Tracing</h4>
        <div className="space-y-4">
          <SelectInput label="Number of Colors" value={options.numberofcolors} options={COLOR_COUNTS} onChange={(v) => update({ numberofcolors: v })} disabled={disabled} />
          <SelectInput label="Color Sampling" value={options.colorsampling} options={SAMPLING_MODES} onChange={(v) => update({ colorsampling: v })} disabled={disabled} />
          <SelectInput label="Detail Scale" value={options.scale} options={SCALE_OPTIONS} onChange={(v) => update({ scale: v })} disabled={disabled} />
          <Slider label="Line Threshold" value={options.ltres} min={0.01} max={10} step={0.01} onChange={(v) => update({ ltres: v })} disabled={disabled} />
          <Slider label="Curve Threshold" value={options.qtres} min={0.01} max={10} step={0.01} onChange={(v) => update({ qtres: v })} disabled={disabled} />
          <Slider label="Min Path Length" value={options.pathomit} min={0} max={100} step={1} onChange={(v) => update({ pathomit: v })} disabled={disabled} />
          <Slider label="Blur Radius" value={options.blurradius} min={0} max={20} step={0.5} onChange={(v) => update({ blurradius: v })} disabled={disabled} />
          <Slider label="Blur Delta" value={options.blurdelta} min={1} max={255} step={1} onChange={(v) => update({ blurdelta: v })} disabled={disabled} />
          <Toggle label="Right Angle Enhance" checked={options.rightangleenhance} onChange={(v) => update({ rightangleenhance: v })} disabled={disabled} />
          <Toggle label="Line Filter" checked={options.linefilter} onChange={(v) => update({ linefilter: v })} disabled={disabled} />
          <Toggle label="ViewBox" checked={options.viewbox} onChange={(v) => update({ viewbox: v })} disabled={disabled} />
        </div>
      </div>
    </div>
  );
}
