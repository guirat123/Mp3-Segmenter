import { useEffect, useMemo, useRef, useState } from "react";
import Dropzone from "../components/Dropzone.jsx";
import TimeInput from "../components/TimeInput.jsx";
import RangeSlider from "../components/RangeSlider.jsx";
import WaveformPlayer from "../components/WaveformPlayer.jsx";
import Spinner from "../components/Spinner.jsx";
import { formatTime } from "../utils/time.js";
import { addHistoryItem, blobToDataUrl } from "../utils/history.js";

export default function Extractor() {
  const [file, setFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [customName, setCustomName] = useState("");
  const [status, setStatus] = useState("idle"); // idle | working | done | error
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const waveformRef = useRef(null);

  // Revoke any previous object URL when the file changes.
  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setCustomName(file.name.replace(/\.mp3$/i, "") + "-clip");
    setStatus("idle");
    setError("");
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onReady = (dur) => {
    setDuration(dur);
    setStart(0);
    setEnd(dur);
  };

  const segmentLength = Math.max(0, end - start);
  const canExtract =
    !!file && duration > 0 && end > start && start >= 0 && end <= duration + 0.01 && status !== "working";

  const onExtract = async () => {
    if (!canExtract) return;
    setStatus("working");
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("start", String(start));
      form.append("end", String(end));
      form.append("name", customName || "segment");

      const res = await fetch("/api/extract", { method: "POST", body: form });
      if (!res.ok) {
        let msg = "Extraction failed";
        try {
          const j = await res.json();
          if (j?.error) msg = j.error;
        } catch {
          /* ignore */
        }
        throw new Error(msg);
      }
      const blob = await res.blob();

      // Trigger browser download.
      const safeName = (customName || "segment").trim() || "segment";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName}.mp3`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      // Persist in history.
      try {
        const dataUrl = await blobToDataUrl(blob);
        addHistoryItem({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          originalFileName: file.name,
          segmentName: safeName,
          start,
          end,
          timestamp: new Date().toISOString(),
          dataUrl,
        });
      } catch {
        // Non-fatal: history persistence failure.
      }

      setStatus("done");
      setFlash(`Downloaded ${safeName}.mp3 (${formatTime(segmentLength)})`);
    } catch (err) {
      setStatus("error");
      setError(err.message || "Something went wrong");
    }
  };

  useEffect(() => {
    if (!flash) return undefined;
    const t = setTimeout(() => setFlash(""), 3500);
    return () => clearTimeout(t);
  }, [flash]);

  const infoPill = useMemo(() => {
    if (!file) return null;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1">
          <span className="font-medium">{file.name}</span>
        </span>
        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1">{sizeMB} MB</span>
        {duration > 0 && (
          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1">
            Duration {formatTime(duration)}
          </span>
        )}
      </div>
    );
  }, [file, duration]);

  return (
    <div className="animate-slide-up">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Extractor
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Upload an MP3, choose a range, and download the trimmed segment.
      </p>

      <div className="mt-6 card p-6">
        {!file ? (
          <Dropzone onFile={setFile} />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {infoPill}
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setFile(null);
                  setAudioUrl("");
                  setDuration(0);
                  setStart(0);
                  setEnd(0);
                  setStatus("idle");
                  setError("");
                }}
              >
                Change file
              </button>
            </div>

            <WaveformPlayer
              ref={waveformRef}
              audioUrl={audioUrl}
              start={start}
              end={end}
              onReady={onReady}
            />

            <div>
              <div className="flex items-center justify-between">
                <span className="label">Selection</span>
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                  {formatTime(start)} → {formatTime(end)} · {formatTime(segmentLength)}
                </span>
              </div>
              <div className="mt-2">
                <RangeSlider
                  max={duration}
                  start={start}
                  end={end}
                  onChange={({ start: s, end: e }) => {
                    setStart(s);
                    setEnd(e);
                  }}
                  disabled={status === "working" || duration <= 0}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TimeInput
                id="start-time"
                label="Start time"
                value={start}
                max={Math.max(0, end - 0.05)}
                onChange={(v) => setStart(Math.max(0, Math.min(v, end - 0.05)))}
                disabled={status === "working"}
              />
              <TimeInput
                id="end-time"
                label="End time"
                value={end}
                max={duration}
                onChange={(v) => setEnd(Math.max(start + 0.05, Math.min(v, duration)))}
                disabled={status === "working"}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => waveformRef.current?.playRange(start, end)}
                disabled={duration <= 0}
              >
                ▶ Play selection
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => waveformRef.current?.playPause()}
                disabled={duration <= 0}
              >
                Play / Pause
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_auto] items-end">
              <div className="flex flex-col gap-1">
                <label htmlFor="segment-name" className="label">
                  File name
                </label>
                <div className="relative">
                  <input
                    id="segment-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="my-clip"
                    className="input pr-12"
                    disabled={status === "working"}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    .mp3
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary h-10"
                onClick={onExtract}
                disabled={!canExtract}
              >
                {status === "working" ? (
                  <>
                    <Spinner /> Extracting…
                  </>
                ) : (
                  "Extract & download"
                )}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 px-4 py-3 text-sm animate-fade-in"
              >
                {error}
              </div>
            )}
            {flash && (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 px-4 py-3 text-sm animate-fade-in"
              >
                {flash}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
