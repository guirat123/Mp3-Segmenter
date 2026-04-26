# MP3 Segment Extractor (Full-Stack)

A production-ready full-stack web app to upload MP3 files, extract specific audio ranges, preview output, download segments, and keep local history.

## Tech Stack

- Frontend: React (hooks) + Tailwind CSS + Vite
- Backend: Node.js + Express
- Audio processing: `ffmpeg` via `fluent-ffmpeg` + `ffmpeg-static`

## Folder Structure

```text
mp3 seg/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioPreview.jsx
│   │   │   ├── FileDropzone.jsx
│   │   │   ├── HistoryList.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── TimeInput.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── services/
│   │   │   └── ffmpegService.js
│   │   ├── utils/
│   │   │   └── time.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
└── README.md
```

## Features

- Responsive navbar with `Home`, `Extractor`, `History`, `About`
- MP3 upload via drag-and-drop or file picker
- Time input in `seconds`, `mm:ss`, or `hh:mm:ss`
- Audio preview for original file and extracted segment download
- Segment naming: `[custom_name].mp3`
- Extraction history in `localStorage`
- Error handling + loading states + dark mode toggle

## Setup Instructions

### 1) Install dependencies

```bash
cd "mp3 seg"
npm install
npm run install:all

cd server
npm install
cd ../client
npm install
```

If you use the root scripts, you only need:

```bash
cd "mp3 seg"
npm install
npm run install:all
```

### 2) Configure environment

```bash
# server
cd server
copy .env.example .env

# client
cd ../client
copy .env.example .env
```

On macOS/Linux, use:

```bash
cp .env.example .env
```

### 3) Run backend

```bash
cd server
npm run dev
```

Backend runs on `http://localhost:5000`.

### 4) Run frontend

```bash
cd client
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 5) Run both with one command

```bash
cd "mp3 seg"
npm run dev
```

This starts backend and frontend together in one terminal.

## API

### `POST /api/extract`

Form-data fields:

- `audio` (MP3 file)
- `startTime` (seconds or mm:ss)
- `endTime` (seconds or mm:ss)
- `segmentName` (desired output name)

Response:

```json
{
  "downloadUrl": "http://localhost:5000/outputs/my-segment-uuid.mp3",
  "fileName": "my-segment.mp3",
  "originalFileName": "source.mp3",
  "startTime": "00:10",
  "endTime": "00:30",
  "segmentName": "my-segment"
}
```

## Notes

- Extracted files are stored in `server/outputs`.
- Temporary uploaded files are cleaned automatically.
- For production, place the API behind a reverse proxy and persist history in a database instead of localStorage.

## Deployment (Single Service)

You can deploy this app as **one Node service** (backend + built frontend served by Express).

### Render (recommended)

1. Push this repo to GitHub.
2. In Render, create a new **Web Service** from your repo.
3. Use these settings:
   - Root Directory: `server`
   - Build Command: `npm install && npm install --prefix ../client && npm run build --prefix ../client`
   - Start Command: `npm start`
4. Add environment variables:
   - `PORT` = `10000` (or leave default from Render)
   - `CLIENT_ORIGIN` = your deployed URL (optional; leave empty to allow all origins)
5. Deploy. Your site will be available at the Render URL.

### Railway

1. Create a new Railway project from this repo.
2. Set service root to `server`.
3. Use the same build/start commands:
   - Build: `npm install && npm install --prefix ../client && npm run build --prefix ../client`
   - Start: `npm start`
4. Add `CLIENT_ORIGIN` only if you want strict CORS.
