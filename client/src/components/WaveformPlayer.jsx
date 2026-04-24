import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import WaveSurfer from "wavesurfer.js";
import { formatTime } from "../utils/time.js";

// Waveform-based player with a visual selection region. Selection is driven by
// the `start` / `end` props; `onReady` reports the total duration upstream.
//
// Exposed imperative API:
//   playRange(from, to) — play a specific range once.
//   playPause()         — toggle global playback of the selection.
const WaveformPlayer = forwardRef(function WaveformPlayer(
  { audioUrl, start, end, onReady, onSeek, height = 96 },
  ref
) {
  const containerRef = useRef(null);
  const wsRef = useRef(null);
  const stopAtRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current || !audioUrl) return undefined;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#c7d2fe",
      progressColor: "#6366f1",
      cursorColor: "#111827",
      height,
      barWidth: 2,
      barRadius: 2,
      barGap: 2,
      normalize: true,
      url: audioUrl,
    });

    wsRef.current = ws;
    setLoading(true);

    ws.on("ready", () => {
      setDuration(ws.getDuration());
      setLoading(false);
      if (onReady) onReady(ws.getDuration());
    });
    ws.on("play", () => setIsPlaying(true));
    ws.on("pause", () => setIsPlaying(false));
    ws.on("finish", () => setIsPlaying(false));
    ws.on("timeupdate", (t) => {
      setCurrentTime(t);
      if (stopAtRef.current != null && t >= stopAtRef.current) {
        ws.pause();
        stopAtRef.current = null;
      }
    });
    ws.on("interaction", () => {
      if (onSeek) onSeek(ws.getCurrentTime());
    });

    return () => {
      ws.destroy();
      wsRef.current = null;
    };
  }, [audioUrl, height, onReady, onSeek]);

  useImperativeHandle(
    ref,
    () => ({
      playRange: (from, to) => {
        const ws = wsRef.current;
        if (!ws || !ws.getDuration()) return;
        const d = ws.getDuration();
        const s = Math.max(0, Math.min(from, d));
        const e = Math.max(s + 0.05, Math.min(to, d));
        stopAtRef.current = e;
        ws.setTime(s);
        ws.play();
      },
      playPause: () => {
        const ws = wsRef.current;
        if (!ws) return;
        stopAtRef.current = null;
        ws.playPause();
      },
      stop: () => {
        const ws = wsRef.current;
        if (!ws) return;
        stopAtRef.current = null;
        ws.pause();
        ws.setTime(0);
      },
    }),
    []
  );

  // Render selection overlay as a positioned div above the waveform.
  const selStyle =
    duration > 0
      ? {
          left: `${(Math.max(0, Math.min(start, duration)) / duration) * 100}%`,
          width: `${
            ((Math.max(start, Math.min(end, duration)) - Math.max(0, Math.min(start, duration))) /
              duration) *
            100
          }%`,
        }
      : { left: 0, width: 0 };

  return (
    <div className="w-full">
      <div className="relative rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
        <div ref={containerRef} className="relative" />
        {/* Selection highlight */}
        <div
          className="pointer-events-none absolute top-3 bottom-3 bg-brand-500/25 border-x-2 border-brand-500 rounded-sm transition-all"
          style={{
            ...selStyle,
            left: `calc(${selStyle.left} + 0.75rem)`,
          }}
          aria-hidden="true"
        />
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400 animate-pulse-soft">
            Loading waveform…
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
        <span>{formatTime(currentTime)}</span>
        <span aria-live="polite">
          {isPlaying ? "Playing" : "Paused"}
        </span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
});

export default WaveformPlayer;
