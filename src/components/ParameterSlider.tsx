import React from 'react';

interface ParameterSliderProps {
  label: string;
  chineseLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  description?: string;
  standardRangeText?: string;
  onChange: (val: number) => void;
}

export const ParameterSlider: React.FC<ParameterSliderProps> = ({
  label,
  chineseLabel,
  value,
  min,
  max,
  step,
  unit,
  description,
  standardRangeText,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1.5 border-b border-zinc-805-not-real border-zinc-800/40 pb-3">
      {/* Label and display row */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-2xs font-bold text-zinc-300 font-mono tracking-wide">
            {label} <span className="text-zinc-400 font-normal">/ {chineseLabel}</span>
          </span>
          {description && (
            <span className="text-4xs text-zinc-500 mt-0.5 leading-tight">
              {description}
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-850/80 font-mono">
          <span className="text-xs font-bold text-indigo-400">
            {value}
          </span>
          <span className="text-4xs text-zinc-500">
            {unit}
          </span>
        </div>
      </div>

      {/* Slider controls */}
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="flex-1 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 text-indigo-500"
        />
      </div>

      {/* Compliance / Reference notes */}
      {standardRangeText && (
        <span className="text-4xs text-zinc-500 font-mono italic leading-none mt-0.5">
          参考基准：{standardRangeText}
        </span>
      )}
    </div>
  );
};
