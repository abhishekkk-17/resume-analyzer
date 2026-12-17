# Resume Analyzer – AI Resume Feedback

Upload a resume (PDF, DOCX or TXT) and get an AI-generated score, strengths, weaknesses, matched and missing keywords, and specific edits to make. Optionally paste a job description to see how well the resume fits it.

**Live demo:**https://resume-analyzer-kappa-blush.vercel.app

![Resume Analyzer example result](screenshot.png)

_Example result screen._

## Features

- Drag-and-drop upload for PDF, DOCX and TXT files (max 5 MB)
- Overall score plus formatting, impact, skills and clarity sub-scores
- Strengths, weaknesses and 4-6 concrete suggestions
- Matched and missing keywords, tailored to a pasted job description
- Rate limiting to protect the API quota, plus friendly error messages
- The file is read once in memory and is never stored

## Tech stack

| Part | Tech |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, Multer |
| File parsing | unpdf (PDF), mammoth (DOCX) |
| AI | Google Gemini API (`@google/genai`) |

## How it works

1. The browser sends the file (and optional job description) to `POST /api/analyze`.
2. The server extracts plain text from the file.
3. The text goes to Gemini with a strict instruction to answer in JSON. The resume is treated as data, so instructions hidden inside a resume are ignored.
4. The server validates and cleans the JSON, then returns it to the UI.

## Run locally

You need Node 18+ and a free Gemini API key from [Google AI Studio](https://aistudio.google.com).

**1. Backend**

```bash
cd server
npm install
cp .env.example .env     # then put your GEMINI_API_KEY in .env
npm run dev
```

**2. Frontend** (in a new terminal)

```bash
cd client
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5002
npm run dev
```

Open http://localhost:5173

## Environment variables

`server/.env`

| Name | Example |
| --- | --- |
| `PORT` | `5002` |
| `GEMINI_API_KEY` | your key (never commit this) |
| `CLIENT_URL` | `http://localhost:5173` |
| `GEMINI_MODEL` | optional, to force a specific model |

`client/.env`

| Name | Example |
| --- | --- |
| `VITE_API_URL` | `http://localhost:5002` |

## API

`POST /api/analyze` (multipart form data)

| Field | Type | Notes |
| --- | --- | --- |
| `resume` | file | PDF, DOCX or TXT, max 5 MB |
| `jobDescription` | text | optional, max 6000 characters |

Returns `{ analysis: { score, summary, strengths, weaknesses, matchedKeywords, missingKeywords, suggestions, sections }, meta }`.

## Tests

```bash
cd server
npm test
```

10 tests cover file parsing, validation, rate limiting and error handling, using a fake AI so no API key is needed.

## Deployment

- **Backend:** Render (root directory `server`, build `npm install`, start `npm start`). Set `GEMINI_API_KEY` and `CLIENT_URL`.
- **Frontend:** Vercel (root directory `client`). Set `VITE_API_URL` to the Render URL.

## Author

Abhishek Prasad Hule – final-year B.Tech CSE student, MIT-WPU Pune.
