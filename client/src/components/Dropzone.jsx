import { useCallback, useRef, useState } from "react";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "../constants.js";

// Reusable MP3 drop zone: supports drag-and-drop + click to open file picker.
export default function Dropzone({ onFile, disabled = false }) {
  const [isOver, setIsOver] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFile = useCallback(
    (file) => {
      if (!file) return;
      const isMp3 =
        file.type === "audio/mpeg" ||
        file.type === "audio/mp3" ||
        file.name.toLowerCase().endsWith(".mp3");
      if (!isMp3) {
        setError("Please select an MP3 file.");
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
        setError(`That file is ${sizeMB} MB. Max upload size is ${MAX_UPLOAD_MB} MB.`);
        return;
      }
      setError("");
      onFile(file);
    },
    [onFile]
  );

  return (
    <div>
      <label
        htmlFor="mp3-file-input"
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsOver(false);
          if (disabled) return;
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={[
          "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer",
          isOver
            ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20"
            : "border-slate-300 bg-white hover:border-brand-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-500 dark:hover:bg-slate-800",
          disabled ? "opacity-50 cursor-not-allowed" : "",
        ].join(" ")}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-10 w-10 text-brand-600 dark:text-brand-400"
          aria-hidden="true"
        >
          <path d="M12 3v12" />
          <path d="m7 8 5-5 5 5" />
          <path d="M5 21h14a2 2 0 0 0 2-2v-4" />
          <path d="M3 15v4a2 2 0 0 0 2 2" />
        </svg>
        <div>
          <p className="text-base font-medium text-slate-800 dark:text-slate-100">
            Drop your MP3 here
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            or <span className="text-brand-600 dark:text-brand-400">click to browse</span>
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Max {MAX_UPLOAD_MB} MB
          </p>
        </div>
        <input
          id="mp3-file-input"
          ref={inputRef}
          type="file"
          accept="audio/mpeg,audio/mp3,.mp3"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </label>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 animate-fade-in">{error}</p>
      )}
    </div>
  );
}
