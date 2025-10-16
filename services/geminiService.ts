
import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  getChatResponseStream: async (question: string, context: string) => {
    console.log("AI: Getting chat response for question:", question);
    
    try {
      const prompt = `Based *only* on the context provided below, answer the user's question. Do not use any external knowledge. If the answer is not in the context, say "I cannot find information about that in the provided documents."

      CONTEXT:
      ---
      ${context}
      ---
      
      QUESTION: ${question}`;

      const response = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response;
    } catch (error) {
      console.error("Error getting chat response from Gemini:", error);
      throw new Error("Failed to get response from AI.");
    }
  },

  // This is a placeholder to show where the transcription call would go.
  // In a real app, you would use a model suited for audio processing.
  transcribeAudio: async (filePath: string): Promise<any> => {
     console.log(`AI: Simulating transcription for file at ${filePath}...`);
     // In a real implementation, you would use a Gemini model capable of audio input.
     // For example, you might upload the file and pass its URI to the model.
     // For now, we return a mock response.
     await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate network delay
     return {
        content: "Interviewer: Thank you for coming in today... Candidate: Of course. I've been a senior project manager for five years...",
        // segments: [...] 
     };
  }
};
