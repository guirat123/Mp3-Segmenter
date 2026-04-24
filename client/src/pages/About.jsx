export default function About() {
  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        About MP3 Segmenter
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-300">
        A small full-stack app for extracting a specific segment from an MP3 file. Built as a
        demonstration of a clean React + Tailwind frontend paired with a lightweight Express +
        ffmpeg backend.
      </p>

      <section className="mt-8 card p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Purpose</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Sometimes you just need a clean 20 seconds from the middle of a longer recording — a
          clip for a ringtone, a sample, a teaser, or a quote. MP3 Segmenter gives you a precise
          and pleasant interface to do exactly that, without signing up for anything.
        </p>
      </section>

      <section className="mt-6 card p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">How to use</h2>
        <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
          <li>Open the <span className="font-medium">Extractor</span> page.</li>
          <li>Drag an MP3 onto the drop zone (or click to browse).</li>
          <li>
            Pick start and end — type <code className="px-1 rounded bg-slate-100 dark:bg-slate-800">mm:ss</code>
            {" "}or drag the slider handles over the waveform.
          </li>
          <li>Preview just the selection, name the clip, and hit <span className="font-medium">Extract & download</span>.</li>
          <li>The segment is saved to your browser history so you can replay or re-download it later.</li>
        </ol>
      </section>

      <section className="mt-6 card p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Key features</h2>
        <ul className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
          <li>• Drag & drop MP3 upload</li>
          <li>• Waveform visualization (wavesurfer.js)</li>
          <li>• Slider-based trimming with drag handles</li>
          <li>• <code>mm:ss</code> and seconds time input</li>
          <li>• Selection preview playback</li>
          <li>• Custom-named MP3 downloads</li>
          <li>• LocalStorage segment history</li>
          <li>• Dark mode, animations, mobile-responsive</li>
        </ul>
      </section>

      <section className="mt-6 card p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Tech stack</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          React 18, React Router, Tailwind CSS, wavesurfer.js on the frontend. Node.js + Express
          + fluent-ffmpeg on the backend.
        </p>
      </section>
    </div>
  );
}
