import { Link } from "react-router-dom";

const features = [
  {
    title: "Drag & drop upload",
    desc: "Drop any MP3 right onto the page — no accounts, no uploads to the cloud unless you extract.",
  },
  {
    title: "Precise trimming",
    desc: "Pick start and end with text input, sliders, or drag handles on the waveform.",
  },
  {
    title: "Instant download",
    desc: "Give your clip a custom name and grab it as an MP3 — powered by ffmpeg on the server.",
  },
  {
    title: "Local history",
    desc: "Your recent segments live in your browser so you can replay or re-download them anytime.",
  },
];

export default function Home() {
  return (
    <div className="animate-slide-up">
      <section className="py-12 sm:py-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-900/30 px-3 py-1 text-xs font-medium text-brand-700 dark:text-brand-300">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
          Fast · Private · Free
        </span>
        <h1 className="mt-6 text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
          Cut the perfect clip from any MP3.
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300">
          Upload an audio file, scrub the waveform, pick a range, and download the trimmed
          segment — all in your browser.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/extractor" className="btn-primary px-6 py-3 text-base">
            Open the extractor
          </Link>
          <Link to="/about" className="btn-secondary px-6 py-3 text-base">
            Learn more
          </Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2 mt-4">
        {features.map((f) => (
          <div key={f.title} className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
