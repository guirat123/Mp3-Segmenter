export const parseTimeToSeconds = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return NaN;

  const trimmed = value.trim();
  if (!trimmed) return NaN;

  if (/^\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);

  const parts = trimmed.split(":").map((part) => Number(part));
  if (parts.some((part) => Number.isNaN(part))) return NaN;

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  }

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  }

  return NaN;
};

export const formatSeconds = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00.000";
  const totalMillis = Math.round(seconds * 1000);
  const whole = Math.floor(totalMillis / 1000);
  const minutes = Math.floor(whole / 60);
  const rem = whole % 60;
  const millis = totalMillis % 1000;
  return `${String(minutes).padStart(2, "0")}:${String(rem).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
};
