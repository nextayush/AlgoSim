import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize the client
const ai = new GoogleGenAI({ apiKey });

export const getCodeExplanation = async (algoName: string) => {
    if (!apiKey) return "API Key is missing.";
  
    try {
      const prompt = `
        Provide a pseudocode representation of ${algoName} and a brief explanation of its time complexity.
        Format the response in Markdown.
      `;
  
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
  
      return response.text || "No explanation available.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Could not fetch code explanation.";
    }
  };
