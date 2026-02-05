
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Google GenAI client using the environment variable directly as required.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ModerationResult {
  isSafe: boolean;
  reason?: string;
}

export const moderateContent = async (text: string): Promise<ModerationResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following anonymous confession for:
      1. Specific names of people.
      2. Phone numbers or email addresses.
      3. Physical addresses.
      4. Hate speech, direct threats, or extreme harassment.
      
      Confession: "${text}"
      
      Return a JSON response indicating if it's safe to post.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSafe: { type: Type.BOOLEAN, description: "Whether the text is safe to post." },
            reason: { type: Type.STRING, description: "If unsafe, short reason for rejection." }
          },
          required: ["isSafe"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"isSafe": true}');
    return result;
  } catch (error) {
    console.error("Moderation failed", error);
    // Fail-safe: if API fails, allow but maybe flag or just let it through if we trust the user.
    // For production, we might want to block or use a simpler regex fallback.
    return { isSafe: true };
  }
};
