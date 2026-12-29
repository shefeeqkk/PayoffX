import { useState } from 'react';

export const DESIGNATION_PRESETS = [
  'Spouse',
  'Partner',
  'Parent',
  'Sibling',
  'Co-owner',
  'Member',
] as const;

interface DesignationPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export function DesignationPicker({
  value,
  onChange,
  label = 'Designation',
}: DesignationPickerProps) {
  const isPreset = DESIGNATION_PRESETS.some((p) => p === value);
  const [customMode, setCustomMode] = useState(!isPreset && value.length > 0);

  return (
    <div className="space-y-2">
      <span className="block text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {DESIGNATION_PRESETS.map((preset) => {
          const active = !customMode && value === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setCustomMode(false);
                onChange(preset);
              }}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {preset}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            setCustomMode(true);
            if (isPreset) onChange('');
          }}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            customMode
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-500/20 dark:text-indigo-200'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          Other
        </button>
      </div>
      {customMode && (
        <input
          type="text"
          maxLength={24}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Custom designation"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600"
        />
      )}
    </div>
  );
}
