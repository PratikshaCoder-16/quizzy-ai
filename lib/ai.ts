import { Groq } from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Generates structured content (Quiz or Flashcards) using Groq SDK.
 * @param text The input text/notes to generate content from.
 * @param mode The type of content to generate ("quiz" or "flashcard").
 * @param count The number of items to generate.
 * @returns An array of generated items.
 */
export async function generateAIContent(
  text: string,
  mode: "quiz" | "flashcard",
  count: number = 10
) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not defined in environment variables.");
  }

  const systemPrompt =
    mode === "quiz"
      ? `You are a strict academic assistant. I will provide you with a text. You MUST generate exactly ${count} high-quality multiple-choice questions based ONLY on the facts and information in that text. If the text is empty or irrelevant, return an empty list. DO NOT use your general knowledge. ONLY use the provided text.
      
      The output MUST be a JSON object with a key "data" which is an array of objects.
      Each object in the "data" array must have:
      - "question": The question text.
      - "options": An array of exactly 4 strings.
      - "correctIndex": The integer index (0-3) of the correct option.
      - "explanation": A brief explanation of why the answer is correct.`
      : `You are a strict academic assistant. I will provide you with a text. You MUST generate exactly ${count} high-quality flashcards based ONLY on the facts and information in that text. If the text is empty or irrelevant, return an empty list. DO NOT use your general knowledge. ONLY use the provided text.
      
      The output MUST be a JSON object with a key "data" which is an array of objects.
      Each object in the "data" array must have:
      - "front": The term, question, or term on the front of the card.
      - "back": The definition, answer, or explanation on the back of the card.`;

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `USER PROVIDED TEXT: ### ${text} ###` },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3, // Lower temperature for more factual consistency
      max_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content received from Groq AI.");
    }

    const parsed = JSON.parse(content);
    return parsed.data || [];
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new Error("Failed to generate content using AI. Please check your notes/file and try again.");
  }
}
