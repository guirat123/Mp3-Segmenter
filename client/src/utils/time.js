// Time formatting/parsing helpers shared across the app.

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Accepts "ss", "ss.s", "m:ss", or "mm:ss(.s)" and returns seconds (number) or NaN.
export function parseTime(value) {
  if (value === null || value === undefined || value === "") return NaN;
  const str = String(value).trim();
  if (str.includes(":")) {
    const parts = str.split(":");
    if (parts.length !== 2) return NaN;
    const mm = Number(parts[0]);
    const ss = Number(parts[1]);
    if (!Number.isFinite(mm) || !Number.isFinite(ss) || ss < 0 || ss >= 60 || mm < 0) {
      return NaN;
    }
    return mm * 60 + ss;
  }
  const n = Number(str);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}
