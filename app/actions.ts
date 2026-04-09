"use server";

import { redirect } from "next/navigation";
import { generateAIContent } from "@/lib/ai";
import pdf from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

/**
 * Server action to handle content generation request.
 * Extracts text from files if present, validates content, and calls AI layer.
 * @param formData FormData containing file, notes, mode, and size.
 */
export async function handleGenerate(formData: FormData) {
  console.time("generation_total");
  const file = formData.get("file") as File | null;
  const notes = (formData.get("notes") as string) || "";
  const mode = (formData.get("mode") as string) || "quiz";
  const size = parseInt(formData.get("size") as string) || 10;

  let textToProcess = notes;

  // Process file if present and valid
  if (file && file.size > 0) {
    console.time("extraction");
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith(".pdf")) {
        const data = await pdf(buffer);
        textToProcess = data.text;
      } else if (fileName.endsWith(".docx")) {
        const res = await mammoth.extractRawText({ buffer });
        textToProcess = res.value;
      } else if (fileName.endsWith(".txt")) {
        textToProcess = buffer.toString("utf8");
      }
    } catch (error) {
      console.error("CRITICAL: File Text Extraction Failed", {
        fileName: file?.name,
        error: error instanceof Error ? error.message : error,
      });
      throw new Error("FAILED_TO_EXTRACT_TEXT");
    } finally {
      console.timeEnd("extraction");
    }
  }

  const cleanedText = textToProcess?.trim() || "";
  
  // Hardened validation
  if (cleanedText.length === 0) {
    console.error("Extraction resulted in empty text");
    throw new Error("FILE_READ_EMPTY");
  }

  if (cleanedText.length < 50) {
    throw new Error("TEXT_TOO_SHORT");
  }

  try {
    const result = await generateAIContent(cleanedText, mode as any, size);
    
    if (!result || !Array.isArray(result) || result.length === 0) {
      throw new Error("AI_GENERATION_FAILED");
    }

    const encodedData = encodeURIComponent(JSON.stringify(result));
    const destination = `/${mode}?data=${encodedData}`;
    
    console.timeEnd("generation_total");
    redirect(destination);
  } catch (error: any) {
    if (error.message === "NEXT_REDIRECT") {
      throw error;
    }
    
    console.error("Server Action Failed:", error.message);
    throw error;
  }
}
