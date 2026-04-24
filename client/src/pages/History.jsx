import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { deleteHistoryItem, loadHistory } from "../utils/history.js";
import { formatTime } from "../utils/time.js";

export default function History() {
  const [items, setItems] = useState([]);
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    setItems(loadHistory());
  }, []);

  const onPlay = (item) => {
    if (!audioRef.current) return;
    if (playingId === item.id) {
      audioRef.current.pause();
      setPlayingId(null);
      return;
    }
    audioRef.current.src = item.dataUrl;
    audioRef.current.play().catch(() => {});
    setPlayingId(item.id);
  };

  const onDownload = (item) => {
    const a = document.createElement("a");
    a.href = item.dataUrl;
    a.download = `${item.segmentName || "segment"}.mp3`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const onDelete = (item) => {
    if (playingId === item.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingId(null);
    }
    setItems(deleteHistoryItem(item.id));
  };

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Segments you&apos;ve extracted on this device. Stored locally — nothing is uploaded.
          </p>
        </div>
        <Link to="/extractor" className="btn-primary">
          New segment
        </Link>
      </div>

      <audio ref={audioRef} onEnded={() => setPlayingId(null)} className="hidden" />

      {items.length === 0 ? (
        <div className="mt-10 card p-10 text-center">
          <p className="text-slate-600 dark:text-slate-300">No segments yet.</p>
          <Link to="/extractor" className="mt-4 btn-secondary inline-flex">
            Extract your first segment
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {items.map((item) => (
            <li key={item.id} className="card p-4 sm:p-5 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900 dark:text-white">
                    {item.segmentName}
                    <span className="text-slate-400 font-normal"> .mp3</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                    From{" "}
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {item.originalFileName}
                    </span>{" "}
                    · {formatTime(item.start)} → {formatTime(item.end)}{" "}
                    · {new Date(item.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-secondary" onClick={() => onPlay(item)}>
                    {playingId === item.id ? "⏸ Pause" : "▶ Play"}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => onDownload(item)}>
                    ⬇ Download
                  </button>
                  <button type="button" className="btn-danger" onClick={() => onDelete(item)}>
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
