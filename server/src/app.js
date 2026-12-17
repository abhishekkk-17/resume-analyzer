import express from "express";
import cors from "cors";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { extractText, UserError } from "./extract.js";

/** `analyze` is injected so tests can use a fake instead of the real AI. */
export function createApp({ analyze, clientUrl = "http://localhost:5173", maxPerHour = 15 }) {
  const app = express();
  app.set("trust proxy", 1); // behind Render's proxy
  app.use(cors({ origin: clientUrl }));

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  // protects your free Gemini quota from being drained
  const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: maxPerHour,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many analyses from this network. Please try again later." },
  });

  app.get("/", (_req, res) => res.json({ status: "ok", service: "resume-analyzer-api" }));

  app.post("/api/analyze", limiter, upload.single("resume"), async (req, res, next) => {
    try {
      if (!req.file) throw new UserError("Please attach your resume (PDF, DOCX or TXT).");
      const resumeText = await extractText(req.file);
      const jobDescription = String(req.body?.jobDescription || "").slice(0, 6000);
      const analysis = await analyze({ resumeText, jobDescription });
      res.json({ analysis, meta: { characters: resumeText.length, hasJobDescription: Boolean(jobDescription.trim()) } });
    } catch (err) {
      next(err);
    }
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "File is too large (max 5 MB)." : "Upload failed.";
      return res.status(400).json({ error: msg });
    }
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 && !(err instanceof UserError) ? "Something went wrong. Please try again." : err.message });
  });

  return app;
}
