// Dual-handle range slider for selecting start/end times against a known duration.
// Uses two stacked <input type="range"> elements for accessibility + native drag.

export default function RangeSlider({ min = 0, max, start, end, onChange, disabled }) {
  if (!Number.isFinite(max) || max <= 0) return null;
  const step = Math.max(0.01, max / 1000);

  const startPct = ((start - min) / (max - min)) * 100;
  const endPct = ((end - min) / (max - min)) * 100;

  return (
    <div className="relative h-6 select-none">
      {/* Track */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700" />
      {/* Selected range */}
      <div
        className="absolute top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-brand-500"
        style={{ left: `${startPct}%`, right: `${100 - endPct}%` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={start}
        disabled={disabled}
        onChange={(e) => {
          const v = Math.min(Number(e.target.value), end - step);
          onChange({ start: v, end });
        }}
        aria-label="Start time"
        className="range-input"
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={end}
        disabled={disabled}
        onChange={(e) => {
          const v = Math.max(Number(e.target.value), start + step);
          onChange({ start, end: v });
        }}
        aria-label="End time"
        className="range-input"
      />
      <style>{`
        .range-input {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          pointer-events: none;
        }
        .range-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 18px;
          width: 18px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #4f46e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.12);
          cursor: pointer;
          pointer-events: auto;
        }
        .range-input::-moz-range-thumb {
          height: 18px;
          width: 18px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #4f46e5;
          cursor: pointer;
          pointer-events: auto;
        }
        .range-input:focus-visible::-webkit-slider-thumb {
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.35);
        }
      `}</style>
    </div>
  );
}
