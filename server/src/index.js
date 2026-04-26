import "dotenv/config";
import cors from "cors";
import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { extractMp3Segment } from "./services/ffmpegService.js";
import { parseTimeToSeconds } from "./utils/time.js";

const app = express();
const PORT = process.env.PORT || 5000;
app.set("trust proxy", 1);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const tempDir = path.join(__dirname, "..", "temp");
const outputDir = path.join(__dirname, "..", "outputs");

for (const dir of [tempDir, outputDir]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const isConfiguredOrigin =
        configuredOrigins.length > 0 && configuredOrigins.includes(origin);
      const isLocalDevOrigin = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
      const allowAllOrigins = configuredOrigins.length === 0;
      if (allowAllOrigins || isConfiguredOrigin || isLocalDevOrigin) {
        return callback(null, true);
      }
      return callback(new Error("CORS blocked for this origin."));
    }
  })
);
app.use(express.json());
app.use("/outputs", express.static(outputDir));

const clientDistDir = path.join(__dirname, "..", "..", "client", "dist");
const clientIndexPath = path.join(clientDistDir, "index.html");
if (fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientDistDir));
}

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, tempDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
  storage,
  fileFilter: (_, file, cb) => {
    if (file.mimetype === "audio/mpeg" || file.originalname.endsWith(".mp3")) {
      cb(null, true);
      return;
    }
    cb(new Error("Only MP3 files are allowed."));
  }
});

app.get("/api/health", (_, res) => {
  res.json({ status: "ok" });
});

app.post("/api/extract", upload.single("audio"), async (req, res) => {
  const uploadedFile = req.file;
  try {
    if (!uploadedFile) {
      return res.status(400).json({ error: "MP3 file is required." });
    }

    const startSeconds = parseTimeToSeconds(req.body.startTime);
    const endSeconds = parseTimeToSeconds(req.body.endTime);
    const customName = (req.body.segmentName || "segment").trim();

    if (!Number.isFinite(startSeconds) || !Number.isFinite(endSeconds)) {
      return res.status(400).json({ error: "Invalid start or end time format." });
    }

    if (startSeconds < 0 || endSeconds <= startSeconds) {
      return res.status(400).json({ error: "End time must be greater than start time." });
    }

    const safeSegmentName = customName.replace(/[^a-zA-Z0-9-_]/g, "_");
    const fileId = uuidv4();
    const outputFilename = `${safeSegmentName}-${fileId}.mp3`;
    const outputPath = path.join(outputDir, outputFilename);

    await extractMp3Segment({
      inputPath: uploadedFile.path,
      outputPath,
      start: startSeconds,
      duration: endSeconds - startSeconds
    });

    const downloadUrl = `${req.protocol}://${req.get("host")}/outputs/${outputFilename}`;

    return res.json({
      downloadUrl,
      fileName: `${safeSegmentName}.mp3`,
      originalFileName: uploadedFile.originalname,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      segmentName: safeSegmentName
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to extract MP3 segment.",
      details: error.message
    });
  } finally {
    if (uploadedFile?.path && fs.existsSync(uploadedFile.path)) {
      fs.unlinkSync(uploadedFile.path);
    }
  }
});

if (fs.existsSync(clientIndexPath)) {
  app.get("*", (req, res, next) => {
    if (
      req.path.startsWith("/api") ||
      req.path.startsWith("/outputs") ||
      req.path.startsWith("/static")
    ) {
      return next();
    }
    return res.sendFile(clientIndexPath);
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
