# MP3 Segmenter

A full-stack web app for extracting a segment from an MP3 file. React + Tailwind CSS on the
frontend, Node.js + Express + ffmpeg on the backend.

![Hero](https://img.shields.io/badge/stack-React%20%7C%20Tailwind%20%7C%20Express%20%7C%20ffmpeg-6366f1)

## Features

- **Drag & drop MP3 upload** (or click to browse)
- **Waveform preview** with wavesurfer.js, including selection overlay
- **Slider-based trimming** with dual drag handles
- **Precise time input** — accepts seconds (`12.5`) or `mm:ss` (`01:23`)
- **Play selection only** to confirm before extracting
- **Custom-named MP3 download** (`[name].mp3`)
- **LocalStorage history** with play / re-download / delete
- **Dark mode**, smooth animations, loading states, error handling
- **Mobile responsive** with a collapsible mobile nav

## Folder structure

```
mp3-segmenter/
├── client/                     # React + Vite + Tailwind frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .eslintrc.cjs
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/         # Navbar, Dropzone, WaveformPlayer, TimeInput, RangeSlider, Spinner
│       ├── context/            # ThemeContext (dark mode)
│       ├── pages/              # Home, Extractor, History, About
│       └── utils/              # time.js, history.js
├── server/                     # Express + ffmpeg backend
│   ├── index.js                # POST /api/extract, GET /api/health
│   └── uploads/, output/       # temp dirs (gitignored)
├── package.json                # npm workspaces root
└── README.md
```

## Requirements

- Node.js 18+ and npm 9+
- `ffmpeg` available on `PATH` (the server shells out via `fluent-ffmpeg`)

On Ubuntu/Debian: `sudo apt-get install -y ffmpeg`
On macOS: `brew install ffmpeg`

## Setup

```bash
# from repo root
npm install --workspaces --include-workspace-root
```

That installs both the client and server dependencies via npm workspaces.

## Development

Run frontend + backend together:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5174 (proxied at `/api` from the Vite dev server)

Run them individually:

```bash
npm run dev:server     # Express API on :5174 (nodemon)
npm run dev:client     # Vite dev server on :5173
```

## Production build

```bash
npm run build          # builds the React app into client/dist
npm start              # starts the API server (serve client/dist behind your own proxy)
```

## Deployment (Vercel)

The repo ships with a `vercel.json` and a Vercel serverless function under `api/`
that mirrors the Express extract endpoint, so the whole app deploys as a single
Vercel project (static frontend + serverless `/api/extract`).

Trade-offs vs. the traditional Express backend:

- Uploads are capped at **4 MB** because Vercel's serverless functions limit
  request bodies to ~4.5 MB (see `client/src/constants.js`).
- The function uses [`ffmpeg-static`](https://www.npmjs.com/package/ffmpeg-static)
  for the binary and writes through `/tmp` (the only writable path on Vercel).
- `maxDuration` is set to 60s in `vercel.json`.

Deploy from the repo root:

```bash
npm i -g vercel
vercel --token $VERCEL_TOKEN          # first-time link to a Vercel project
vercel deploy --prod --token $VERCEL_TOKEN
```

For larger files / longer trims keep using the Express server in `server/`
behind your own host (Render, Fly, Railway, etc.) — the `api/` function is
purely additive and the local dev story (`npm run dev`) is unchanged.

## API

`POST /api/extract` — multipart form:

| field  | type   | description                           |
|--------|--------|---------------------------------------|
| file   | File   | MP3 file (required, max 100 MB)       |
| start  | number | Start time in seconds (required)      |
| end    | number | End time in seconds (required, > start) |
| name   | string | Optional custom file name             |

Returns an `audio/mpeg` binary stream of the trimmed segment.

## Scripts

| command                | what it does                                  |
|------------------------|-----------------------------------------------|
| `npm run dev`          | Run server + client concurrently              |
| `npm run dev:server`   | Run only the Express API (nodemon)            |
| `npm run dev:client`   | Run only the Vite dev server                  |
| `npm run build`        | Build the React app (`client/dist`)           |
| `npm start`            | Start the Express API                         |
| `npm run lint`         | Lint the client                               |

## License

MIT
