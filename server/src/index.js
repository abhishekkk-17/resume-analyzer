import "dotenv/config";
import { createApp } from "./app.js";
import { analyzeWithGemini } from "./gemini.js";

const PORT = process.env.PORT || 5002;
if (!process.env.GEMINI_API_KEY) console.warn("Warning: GEMINI_API_KEY is not set. /api/analyze will fail.");

const app = createApp({ analyze: analyzeWithGemini, clientUrl: process.env.CLIENT_URL || "http://localhost:5173" });
app.listen(PORT, () => console.log(`Resume Analyzer API running on port ${PORT}`));
