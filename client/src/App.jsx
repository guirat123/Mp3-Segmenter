import { useCallback, useEffect, useMemo, useState } from "react";
import AudioPreview from "./components/AudioPreview";
import FileDropzone from "./components/FileDropzone";
import HeroSection from "./components/HeroSection";
import HistoryList from "./components/HistoryList";
import Navbar from "./components/Navbar";
import TimeInput from "./components/TimeInput";
import WaveformRangeSelector from "./components/WaveformRangeSelector";
import { formatSeconds, parseTimeToSeconds } from "./utils/time";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const HISTORY_KEY = "mp3-segment-history";

function App() {
  const [activePage, setActivePage] = useState("Home");
  const [darkMode, setDarkMode] = useState(true);
  const [file, setFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceDuration, setSourceDuration] = useState(null);
  const [startTime, setStartTime] = useState("00:00.000");
  const [endTime, setEndTime] = useState("00:10.000");
  const [segmentName, setSegmentName] = useState("my-segment");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [extractStatus, setExtractStatus] = useState("idle");
  const [historyFilter, setHistoryFilter] = useState("All");
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  const startSeconds = useMemo(() => parseTimeToSeconds(startTime), [startTime]);
  const endSeconds = useMemo(() => parseTimeToSeconds(endTime), [endTime]);

  const handleFileSelected = useCallback((selectedFile) => {
    if (!selectedFile) return;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);

    const nextUrl = URL.createObjectURL(selectedFile);
    setError("");
    setResult(null);
    setFile(selectedFile);
    setSourceUrl(nextUrl);
    setSourceDuration(null);
    setStartTime("00:00.000");
    setEndTime("00:10.000");
    setExtractStatus("idle");
  }, [sourceUrl]);

  const filteredHistory = useMemo(() => {
    const now = new Date();
    return history.filter((item) => {
      const itemDate = new Date(item.timestamp);
      if (historyFilter === "Today") {
        return itemDate.toDateString() === now.toDateString();
      }
      if (historyFilter === "Last 7 Days") {
        const diff = now.getTime() - itemDate.getTime();
        return diff <= 7 * 24 * 60 * 60 * 1000;
      }
      return true;
    });
  }, [history, historyFilter]);

  const forceDownload = useCallback(async (url, filename) => {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Download failed.");
    }
    const blob = await response.blob();

    // Ask user where to save when File System Access API is available (Chromium browsers).
    if (typeof window.showSaveFilePicker === "function") {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [
          {
            description: "MP3 Audio",
            accept: {
              "audio/mpeg": [".mp3"]
            }
          }
        ]
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    }

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  }, []);

  const pageContent = useMemo(() => {
    if (activePage === "Home") {
      return (
        <HeroSection
          onUploadClick={() => setActivePage("Extractor")}
          onTryDemo={() => {
            setActivePage("Extractor");
            setError("Upload an MP3 to start editing.");
          }}
        />
      );
    }

    if (activePage === "History") {
      return (
        <section className="card">
          <h2 className="mb-4 text-xl font-semibold text-white">Extraction History</h2>
          <HistoryList
            items={filteredHistory}
            activeFilter={historyFilter}
            onFilterChange={setHistoryFilter}
            onDownload={async (url, filename) => {
              try {
                await forceDownload(url, filename);
              } catch {
                setError("Could not download this file. Please try again.");
              }
            }}
            onDelete={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
          />
        </section>
      );
    }

    if (activePage === "About") {
      return (
        <section className="card space-y-3">
          <h2 className="text-xl font-semibold text-white">About</h2>
          <p className="text-slate-300">
            This app helps creators, editors, and podcasters extract precise MP3 sections quickly.
          </p>
          <ul className="list-disc space-y-2 pl-5 text-slate-300">
            <li>Upload MP3 via drag-and-drop or file picker.</li>
            <li>Drag the waveform selection region or type exact time values with milliseconds.</li>
            <li>Preview and download extracted segments instantly.</li>
            <li>Use keyboard shortcuts for faster editing.</li>
          </ul>
        </section>
      );
    }

    return (
      <section className="space-y-5">
        <div className="card">
          <h2 className="mb-4 text-xl font-semibold text-white">Extractor</h2>
          <FileDropzone
            file={file}
            onFileSelected={handleFileSelected}
          />
        </div>

        <AudioPreview audioUrl={sourceUrl} title="Original Audio Preview" duration={sourceDuration} />
        <WaveformRangeSelector
          file={file}
          start={Number.isFinite(startSeconds) ? startSeconds : 0}
          end={Number.isFinite(endSeconds) ? endSeconds : 10}
          onDurationReady={(duration) => {
            setSourceDuration(duration);
            setEndTime((prev) => {
              const parsed = parseTimeToSeconds(prev);
              if (!Number.isFinite(parsed) || parsed > duration) return formatSeconds(duration);
              return prev;
            });
          }}
          onRangeChange={(nextStart, nextEnd) => {
            setStartTime(formatSeconds(nextStart));
            setEndTime(formatSeconds(nextEnd));
          }}
        />

        <div className="card space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TimeInput
              label="Start Time (sec or mm:ss.mmm)"
              value={startTime}
              onChange={setStartTime}
              placeholder="e.g. 12.345 or 00:12.345"
            />
            <TimeInput
              label="End Time (sec or mm:ss.mmm)"
              value={endTime}
              onChange={setEndTime}
              placeholder="e.g. 42.500 or 00:42.500"
            />
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <span className="text-violet-300">#</span> Segment Name
            </label>
            <input
              type="text"
              value={segmentName}
              onChange={(event) => setSegmentName(event.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-violet-500"
              placeholder="custom-name"
            />
            <p className="mt-2 text-xs text-slate-400">Output: {segmentName || "my-segment"}.mp3</p>
          </div>
          <button
            onClick={async () => {
              if (!file) {
                setError("Please upload an MP3 file first.");
                return;
              }
              if (!Number.isFinite(startSeconds) || !Number.isFinite(endSeconds)) {
                setError("Please provide valid start and end times.");
                return;
              }
              if (endSeconds <= startSeconds) {
                setError("End time must be greater than start time.");
                return;
              }

              setError("");
              setIsLoading(true);
              setExtractStatus("processing");
              try {
                const formData = new FormData();
                formData.append("audio", file);
                formData.append("startTime", startTime);
                formData.append("endTime", endTime);
                formData.append("segmentName", segmentName);

                const response = await fetch(`${API_BASE_URL}/api/extract`, {
                  method: "POST",
                  body: formData
                });

                const data = await response.json();
                if (!response.ok) {
                  throw new Error(data.error || "Extraction failed.");
                }

                setResult(data);
                setExtractStatus("success");
                await forceDownload(data.downloadUrl, data.fileName);
                setHistory((prev) => [
                  {
                    id: crypto.randomUUID(),
                    timestamp: new Date().toISOString(),
                    ...data
                  },
                  ...prev
                ]);
              } catch (extractError) {
                if (extractError?.name === "TypeError") {
                  setError("Cannot reach backend API. Start server and check VITE_API_BASE_URL.");
                } else {
                  setError(extractError.message);
                }
                setExtractStatus("idle");
              } finally {
                setIsLoading(false);
              }
            }}
            className={`w-full rounded-lg px-4 py-2 font-medium text-white transition duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
              extractStatus === "success"
                ? "bg-emerald-600 hover:bg-emerald-500"
                : "bg-violet-600 hover:bg-violet-500"
            }`}
            disabled={isLoading}
          >
            {isLoading ? "Processing Segment..." : extractStatus === "success" ? "Ready to Download" : "Extract Segment"}
          </button>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          {result && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-900/10 p-4">
              <p className="mb-2 text-emerald-300">Segment ready: {result.fileName}</p>
              <a
                href={result.downloadUrl}
                onClick={async (event) => {
                  event.preventDefault();
                  try {
                    await forceDownload(result.downloadUrl, result.fileName);
                  } catch {
                    setError("Could not download this file. Please try again.");
                  }
                }}
                className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
              >
                Download Segment
              </a>
            </div>
          )}
        </div>
      </section>
    );
  }, [
    activePage,
    endSeconds,
    endTime,
    error,
    file,
    filteredHistory,
    forceDownload,
    handleFileSelected,
    history,
    extractStatus,
    isLoading,
    historyFilter,
    result,
    segmentName,
    sourceDuration,
    sourceUrl,
    startSeconds,
    startTime
  ]);

  return (
    <div className="min-h-screen bg-[#0B1220] text-slate-100">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">{pageContent}</main>
      <audio
        key={sourceUrl || "empty-audio"}
        src={sourceUrl}
        className="hidden"
        onLoadedMetadata={(event) => setSourceDuration(event.currentTarget.duration)}
      />
    </div>
  );
}

export default App;
