// Express server exposing two endpoints:
//   POST /api/extract  — accepts an MP3 upload + start/end seconds, returns the trimmed MP3.
//   GET  /api/health   — simple health probe.
//
// Uses ffmpeg (via fluent-ffmpeg) for audio trimming. Temporary files are cleaned up
// after the response is sent.

import express from "express";
import cors from "cors";
import multer from "multer";
import ffmpeg from "fluent-ffmpeg";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const UPLOAD_DIR = path.join(__dirname, "uploads");
const OUTPUT_DIR = path.join(__dirname, "output");
for (const dir of [UPLOAD_DIR, OUTPUT_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const id = crypto.randomBytes(8).toString("hex");
    const ext = path.extname(file.originalname) || ".mp3";
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype === "audio/mpeg" ||
      file.mimetype === "audio/mp3" ||
      file.originalname.toLowerCase().endsWith(".mp3");
    cb(ok ? null : new Error("Only MP3 files are supported"), ok);
  },
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// Extract a segment from an uploaded MP3. Body fields: start, end (seconds, numbers).
app.post("/api/extract", upload.single("file"), async (req, res) => {
  const inputPath = req.file?.path;
  if (!inputPath) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const start = Number(req.body.start);
  const end = Number(req.body.end);
  const customName = (req.body.name || "segment").replace(/[^\w\-. ]+/g, "_").trim() || "segment";

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < 0) {
    fs.unlink(inputPath, () => {});
    return res.status(400).json({ error: "Invalid start/end times" });
  }

  const duration = end - start;
  const outPath = path.join(OUTPUT_DIR, `${crypto.randomBytes(8).toString("hex")}.mp3`);

  const cleanup = () => {
    fs.unlink(inputPath, () => {});
    fs.unlink(outPath, () => {});
  };

  try {
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .setStartTime(start)
        .setDuration(duration)
        .audioCodec("libmp3lame")
        .format("mp3")
        .on("end", resolve)
        .on("error", reject)
        .save(outPath);
    });

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(customName)}.mp3"`
    );
    const stream = fs.createReadStream(outPath);
    stream.on("close", cleanup);
    stream.on("error", cleanup);
    stream.pipe(res);
  } catch (err) {
    cleanup();
    console.error("ffmpeg error:", err);
    res.status(500).json({ error: "Failed to process audio" });
  }
});

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: err.message || "Request failed" });
});

const PORT = process.env.PORT || 5174;
app.listen(PORT, () => {
  console.log(`mp3-segmenter server listening on http://localhost:${PORT}`);
});
