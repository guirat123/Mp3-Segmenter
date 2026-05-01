// Vercel serverless function: POST /api/extract
//
// Mirrors server/src/index.js POST /api/extract but adapted for Vercel:
//   - uses ffmpeg-static so a real ffmpeg binary ships with the deployment
//   - parses multipart bodies via formidable (Vercel functions don't run Express)
//   - writes through /tmp (the only writable directory on Vercel)
//   - capped at MAX_UPLOAD_BYTES because Vercel functions have a ~4.5 MB body limit
//
// The legacy server/ workspace is still used for local dev (npm run dev).

import { IncomingForm } from "formidable";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

ffmpeg.setFfmpegPath(ffmpegPath);

export const config = {
  api: { bodyParser: false },
  maxDuration: 60,
};

// 4 MB: stay safely under Vercel's ~4.5 MB serverless body limit.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const sanitizeName = (raw) =>
  (raw || "segment").replace(/[^\w\-. ]+/g, "_").trim() || "segment";

const firstValue = (v) => (Array.isArray(v) ? v[0] : v);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const tmpDir = os.tmpdir();
  const form = new IncomingForm({
    uploadDir: tmpDir,
    keepExtensions: true,
    maxFileSize: MAX_UPLOAD_BYTES,
    multiples: false,
  });

  let parsed;
  try {
    parsed = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        else resolve({ fields, files });
      });
    });
  } catch (err) {
    if (err && err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: `File too large. Vercel limits uploads to ~${(MAX_UPLOAD_BYTES / (1024 * 1024)).toFixed(0)} MB.`,
      });
    }
    return res.status(400).json({ error: err?.message || "Failed to parse upload" });
  }

  const { fields, files } = parsed;
  const file = firstValue(files?.file);
  if (!file?.filepath) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const start = Number(firstValue(fields.start));
  const end = Number(firstValue(fields.end));
  const customName = sanitizeName(firstValue(fields.name));

  const inputPath = file.filepath;
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < 0) {
    fs.unlink(inputPath, () => {});
    return res.status(400).json({ error: "Invalid start/end times" });
  }

  const duration = end - start;
  const outPath = path.join(tmpDir, `${crypto.randomBytes(8).toString("hex")}.mp3`);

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
}
