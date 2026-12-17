import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "../src/app.js";
import { normalizeAnalysis } from "../src/validate.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const fixture = (n) => fs.readFileSync(path.join(dir, "fixtures", n));

// fake AI so tests never use the real key
const calls = [];
const fakeAnalyze = async (input) => {
  calls.push(input);
  return normalizeAnalysis({
    score: 72, summary: "Solid.", strengths: ["a", "b", "c"], weaknesses: ["x", "y", "z"],
    matchedKeywords: ["React"], missingKeywords: ["Docker"],
    suggestions: [{ title: "Add metrics", detail: "Quantify impact." }],
    sections: { formatting: 80, impact: 60, skills: 75, clarity: 70 },
  });
};

async function withServer(opts, fn) {
  const app = createApp({ analyze: fakeAnalyze, ...opts });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { server.close(); }
}

function form(name, buf, type, jd) {
  const f = new FormData();
  if (name) f.append("resume", new Blob([buf], { type }), name);
  if (jd) f.append("jobDescription", jd);
  return f;
}

test("health check", () => withServer({}, async (base) => {
  const r = await (await fetch(base + "/")).json();
  assert.equal(r.status, "ok");
}));

test("analyzes a PDF and passes extracted text to the AI", () => withServer({}, async (base) => {
  calls.length = 0;
  const r = await fetch(base + "/api/analyze", { method: "POST", body: form("sample.pdf", fixture("sample.pdf"), "application/pdf") });
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.equal(j.analysis.score, 72);
  assert.match(calls[0].resumeText, /Riya Sharma/);
  assert.match(calls[0].resumeText, /Socket\.io/);
  assert.equal(j.meta.hasJobDescription, false);
}));

test("analyzes a DOCX with a job description", () => withServer({}, async (base) => {
  calls.length = 0;
  const r = await fetch(base + "/api/analyze", { method: "POST", body: form("sample.docx", fixture("sample.docx"), "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Need React and Docker") });
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.equal(calls[0].jobDescription, "Need React and Docker");
  assert.equal(j.meta.hasJobDescription, true);
}));

test("rejects missing file", () => withServer({}, async (base) => {
  const r = await fetch(base + "/api/analyze", { method: "POST", body: new FormData() });
  assert.equal(r.status, 400);
}));

test("rejects unsupported file type", () => withServer({}, async (base) => {
  const r = await fetch(base + "/api/analyze", { method: "POST", body: form("pic.png", Buffer.from("x"), "image/png") });
  assert.equal(r.status, 415);
}));

test("rejects broken PDF", () => withServer({}, async (base) => {
  const r = await fetch(base + "/api/analyze", { method: "POST", body: form("empty.pdf", fixture("empty.pdf"), "application/pdf") });
  assert.equal(r.status, 422);
}));

test("rejects files over 5 MB", () => withServer({}, async (base) => {
  const big = Buffer.alloc(5 * 1024 * 1024 + 10, "a");
  const r = await fetch(base + "/api/analyze", { method: "POST", body: form("big.txt", big, "text/plain") });
  assert.equal(r.status, 400);
}));

test("rate limit kicks in", () => withServer({ maxPerHour: 2 }, async (base) => {
  const go = () => fetch(base + "/api/analyze", { method: "POST", body: form("sample.pdf", fixture("sample.pdf"), "application/pdf") });
  assert.equal((await go()).status, 200);
  assert.equal((await go()).status, 200);
  assert.equal((await go()).status, 429);
}));

test("AI errors become friendly messages, not stack traces", async () => {
  const boom = async () => { throw new Error("secret internal detail"); };
  const app = createApp({ analyze: boom });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const r = await fetch(base + "/api/analyze", { method: "POST", body: form("sample.pdf", fixture("sample.pdf"), "application/pdf") });
  const j = await r.json();
  server.close();
  assert.equal(r.status, 500);
  assert.ok(!JSON.stringify(j).includes("secret internal detail"));
});

test("normalizeAnalysis clamps and cleans messy AI output", () => {
  const n = normalizeAnalysis({ score: 150, strengths: ["ok", "", null], sections: { impact: -5 }, suggestions: [{ title: "t" }, {}] });
  assert.equal(n.score, 100);
  assert.deepEqual(n.strengths, ["ok", ""].filter(Boolean));
  assert.equal(n.sections.impact, 0);
  assert.equal(n.suggestions.length, 1);
  assert.throws(() => normalizeAnalysis(null));
});
