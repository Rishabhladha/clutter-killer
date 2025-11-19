import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Flashcard, MindMapNode, NoteType } from "../types";

// Strictly initialize with the environment variable as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

// Schema for structured output
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise, catchy title for the note." },
    summary: { type: Type.STRING, description: "A brief 2-3 sentence summary of the content." },
    category: { type: Type.STRING, description: "A single broad category (e.g., Work, Health, Ideas)." },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "5 relevant keywords."
    },
    mindmap: {
      type: Type.OBJECT,
      description: "A hierarchical tree structure for a mindmap.",
      properties: {
        name: { type: Type.STRING },
        children: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              children: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      }
    },
    flashcards: {
      type: Type.ARRAY,
      description: "3 to 5 key study flashcards based on the content.",
      items: {
        type: Type.OBJECT,
        properties: {
          front: { type: Type.STRING, description: "Question or term." },
          back: { type: Type.STRING, description: "Answer or definition." }
        },
        required: ["front", "back"]
      }
    }
  },
  required: ["title", "summary", "category", "tags", "mindmap", "flashcards"]
};

export const analyzeContent = async (content: string, type: NoteType, mediaBase64?: string) => {
  const parts: any[] = [];

  let promptText = "Analyze the following content. Act as a professional knowledge organizer. Extract the key structure, summarize it, and create learning materials.";

  if (type === NoteType.IMAGE && mediaBase64) {
    // Remove data url prefix if present
    const base64Data = mediaBase64.replace(/^data:image\/\w+;base64,/, "");
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: 'image/jpeg' // Assuming jpeg/png compatibility
      }
    });
    promptText += " The content is an image containing text or diagrams.";
  } else if (type === NoteType.AUDIO && mediaBase64) {
    const base64Data = mediaBase64.replace(/^data:audio\/\w+;base64,/, "");
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: 'audio/webm' // Standard browser recording format
      }
    });
    promptText += " The content is a voice recording. Transcribe the main points and organize them.";
  } else if (type === NoteType.PDF && mediaBase64) {
    const base64Data = mediaBase64.replace(/^data:application\/pdf;base64,/, "");
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: 'application/pdf'
      }
    });
    promptText += " The content is a PDF document. Extract the key sections and insights.";
  } else {
    parts.push({ text: content });
  }
  
  parts.push({ text: promptText });

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are a 'Second Brain' AI. Your job is to declutter information. Always return valid JSON matching the schema."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const chatWithNotes = async (query: string, contextNotes: string) => {
  let systemPrompt = "You are the 'Clutter Killer' assistant.";
  
  if (contextNotes && contextNotes.trim().length > 0) {
    systemPrompt += `
    You have access to the user's knowledge base summaries provided below. 
    Answer the user's question based ONLY on the context provided. 
    If the answer isn't in the context, use your general knowledge but mention that it's not in their notes.
    
    Context:
    ${contextNotes}
    `;
  } else {
    systemPrompt += `
    The user currently has no notes in their database. 
    Answer their questions generally and encourage them to upload content (Images, Voice, PDF, or Text) to start building their 'Second Brain'.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: query,
      config: {
        systemInstruction: systemPrompt
      }
    });
    return response.text || "I couldn't process that query.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "Sorry, I encountered an error while connecting to the AI.";
  }
};
