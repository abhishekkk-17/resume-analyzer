import { extractText as pdfText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";

const MAX_CHARS = 20000;

export class UserError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

/** Pull plain text out of an uploaded PDF, DOCX or TXT file. */
export async function extractText(file) {
  const name = (file.originalname || "").toLowerCase();
  let text = "";

  try {
    if (name.endsWith(".pdf") || file.mimetype === "application/pdf") {
      const doc = await getDocumentProxy(new Uint8Array(file.buffer));
      text = (await pdfText(doc, { mergePages: true })).text;
    } else if (name.endsWith(".docx")) {
      text = (await mammoth.extractRawText({ buffer: file.buffer })).value;
    } else if (name.endsWith(".txt") || file.mimetype === "text/plain") {
      text = file.buffer.toString("utf8");
    } else {
      throw new UserError("Unsupported file type. Please upload a PDF, DOCX or TXT file.", 415);
    }
  } catch (err) {
    if (err instanceof UserError) throw err;
    throw new UserError("Could not read this file. Is it a valid, unprotected document?", 422);
  }

  text = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 80) {
    throw new UserError(
      "Very little text found. If this is a scanned image PDF, please upload a text-based PDF or DOCX.",
      422
    );
  }
  return text.slice(0, MAX_CHARS);
}
