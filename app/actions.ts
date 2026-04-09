"use server";

import { redirect } from "next/navigation";
import { generateQuizOrFlashcard } from "@/lib/ai";

/**
 * Server Action: generateContent
 *
 * Accepts FormData from the home page. Extracts notes from text or file,
 * calls the Groq AI, then redirects to /quiz or /flashcard with the
 * generated data encoded in the URL search params.
 */
export async function generateContent(formData: FormData) {
  const mode = formData.get("mode") as "quiz" | "flashcard";
  const COUNT = 10;

  // ── 1. Resolve notes text ────────────────────────────────────────────────
  let notes = (formData.get("notes") as string | null)?.trim() ?? "";

  const file = formData.get("file") as File | null;

  if (file && file.size > 0) {
    const ext = file.name.split(".").pop()?.toLowerCase();

    if (ext === "txt") {
      notes = await file.text();
    } else if (ext === "pdf") {
      // pdf2json must run in Node.js environment (Server Action = server only ✓)
      const { default: PDFParser } = await import("pdf2json");
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      notes = await new Promise<string>((resolve, reject) => {
        const parser = new PDFParser();
        parser.on("pdfParser_dataReady", (data: any) => {
          try {
            const text = data.Pages.map((page: any) =>
              page.Texts.map((t: any) => decodeURIComponent(t.R[0].T)).join(" ")
            ).join("\n");
            resolve(text);
          } catch {
            reject(new Error("Failed to extract text from PDF."));
          }
        });
        parser.on("pdfParser_dataError", (err: any) => reject(err));
        parser.parseBuffer(buffer);
      });
    } else if (ext === "docx") {
      const mammoth = await import("mammoth");
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const result = await mammoth.extractRawText({ buffer });
      notes = result.value;
    }
  }

  // ── 2. Guard: need some content ──────────────────────────────────────────
  if (!notes || notes.trim().length < 20) {
    throw new Error(
      "Please provide at least a few sentences of notes to generate content."
    );
  }

  // ── 3. Call Groq ──────────────────────────────────────────────────────────
  const data = await generateQuizOrFlashcard(notes, mode, COUNT);

  // ── 4. Encode & redirect ──────────────────────────────────────────────────
  const encoded = encodeURIComponent(JSON.stringify(data));
  const path = mode === "quiz" ? "/quiz" : "/flashcard";

  redirect(`${path}?data=${encoded}`);
}
