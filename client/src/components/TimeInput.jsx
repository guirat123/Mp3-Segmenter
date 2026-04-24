import { useEffect, useState } from "react";
import { formatTime, parseTime } from "../utils/time.js";

// Controlled time input that accepts seconds (number) or mm:ss text.
// Calls onChange(seconds) whenever the value parses successfully.
export default function TimeInput({ id, label, value, onChange, max, disabled }) {
  const [text, setText] = useState(formatTime(value));
  const [touched, setTouched] = useState(false);

  // Keep local text in sync when an external source (e.g. slider) changes value.
  useEffect(() => {
    if (!touched) setText(formatTime(value));
  }, [value, touched]);

  const parsed = parseTime(text);
  const invalid = text !== "" && (Number.isNaN(parsed) || (max != null && parsed > max + 0.01));

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        placeholder="mm:ss or seconds"
        value={text}
        disabled={disabled}
        onChange={(e) => {
          setTouched(true);
          const next = e.target.value;
          setText(next);
          const n = parseTime(next);
          if (!Number.isNaN(n)) onChange(n);
        }}
        onBlur={() => {
          setTouched(false);
          const n = parseTime(text);
          if (!Number.isNaN(n)) setText(formatTime(n));
        }}
        className={[
          "input",
          invalid ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : "",
        ].join(" ")}
        aria-invalid={invalid}
      />
    </div>
  );
}
