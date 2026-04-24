import { FiDownload, FiPlay, FiTrash2 } from "react-icons/fi";

const FILTERS = ["Today", "Last 7 Days", "All"];

function HistoryList({ items, onDelete, activeFilter, onFilterChange, onDownload }) {
  if (!items.length) {
    return <p className="text-sm text-slate-400">No extraction history yet.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => onFilterChange(filter)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeFilter === filter
                ? "bg-violet-600 text-white"
                : "border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-violet-500"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-4 shadow-xl shadow-black/20"
        >
          <div className="mb-3 flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-white">{item.segmentName}.mp3</p>
              <p className="text-xs text-slate-400">
                Source: {item.originalFileName} | {item.startTime} - {item.endTime}
              </p>
              <p className="text-xs text-slate-500">{new Date(item.timestamp).toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
              <a
                href={item.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-600 p-2 text-slate-200 transition hover:border-violet-500 hover:bg-slate-800"
                title="Play"
              >
                <FiPlay />
              </a>
              <button
                type="button"
                onClick={() => onDownload(item.downloadUrl, `${item.segmentName}.mp3`)}
                className="rounded-lg border border-slate-600 p-2 text-slate-200 transition hover:border-violet-500 hover:bg-slate-800"
                title="Download"
              >
                <FiDownload />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                className="rounded-lg border border-rose-600/50 p-2 text-rose-300 transition hover:bg-rose-950/40"
                title="Delete"
              >
                <FiTrash2 />
              </button>
            </div>
          </div>
          <div className="h-12 overflow-hidden rounded-lg bg-slate-950/80 px-2 py-1">
            <div className="flex h-full items-center gap-1">
              {Array.from({ length: 34 }).map((_, idx) => (
                <span
                  key={`${item.id}-${idx}`}
                  className="w-1 rounded-full bg-sky-300/80"
                  style={{ height: `${20 + ((idx * 17) % 70)}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default HistoryList;
