
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, AnalysisType, Severity } from "../types";

// --- SCHEMAS ---
const BASE_SCHEMA_PROPS = {
  title: { type: Type.STRING, description: "Short title of the result" },
  subtitle: { type: Type.STRING, description: "Category, product name, or context" },
  description: { type: Type.STRING, description: "Main explanation, diagnosis, or review" },
  primaryListTitle: { type: Type.STRING, description: "Title for the main list (e.g. Fix Steps, Pros, Hazards)" },
  primaryListItems: { type: Type.ARRAY, items: { type: Type.STRING } },
  secondaryListTitle: { type: Type.STRING, description: "Title for secondary list (e.g. Causes, Cons, Tips)" },
  secondaryListItems: { type: Type.ARRAY, items: { type: Type.STRING } },
  recommendation: { type: Type.STRING, description: "Final verdict or call to action" },
  contextUsed: { type: Type.BOOLEAN, description: "Set true if you utilized historical context in this diagnosis" }
};

const REPAIR_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ...BASE_SCHEMA_PROPS,
    severity: { type: Type.STRING, description: "Low, Medium, High, Critical" },
    requiredTools: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          price: { type: Type.STRING },
          link: { type: Type.STRING }
        }
      }
    }
  },
  required: ["title", "description", "primaryListItems", "severity"]
};

const GENERIC_SCHEMA = {
  type: Type.OBJECT,
  properties: BASE_SCHEMA_PROPS,
  required: ["title", "description"]
};

// --- INSTRUCTIONS ---
const SYSTEM_CORE = `You are Quick Fix, an advanced personalized technician. 
You provide analysis that is aware of user history and specific user observations.
If provided, look for patterns in the 'Historical Context'.
If a 'User Note' is provided, prioritize addressing those specific symptoms.
Always provide safe, actionable advice.`;

const INSTRUCTIONS = {
  repair: `${SYSTEM_CORE} Analyze the issue. 
  - Primary List: Step-by-step fix instructions.
  - Secondary List: Possible causes.
  - Severity: Critical if dangerous.
  - Recommend tools.`,
  safety: `${SYSTEM_CORE} Analyze for hazards.`,
  shopping: `${SYSTEM_CORE} Review the product.`,
  inventory: `${SYSTEM_CORE} Identify and stock items.`,
  diy: `${SYSTEM_CORE} Plan the build.`
};

export const analyzeInput = async (
  mediaParts: { data: string, type: 'image' | 'audio', mimeType?: string }[],
  textInput?: string,
  analysisType: AnalysisType = 'repair',
  contextData?: { 
    history?: string; 
    preferences?: string; 
    userNote?: string;
  }
): Promise<AnalysisResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const modelId = "gemini-3-flash-preview";
    let parts: any[] = [];
    
    // Add media parts
    mediaParts.forEach(part => {
      parts.push({ 
        inlineData: { 
          mimeType: part.mimeType || (part.type === 'image' ? 'image/jpeg' : 'audio/pcm;rate=16000'), 
          data: part.data 
        } 
      });
    });

    // Add main text input if provided
    if (textInput) {
      parts.push({ text: `Analysis request or description: ${textInput}` });
    }

    // Always add a general prompt if no text is provided but media is
    if (!textInput && mediaParts.length > 0) {
      parts.push({ text: `Analyze the provided ${mediaParts.map(m => m.type).join(' and ')} for a ${analysisType} diagnosis.` });
    }

    if (contextData) {
      if (contextData.userNote) parts.push({ text: `User observation: "${contextData.userNote}"` });
      if (contextData.history) parts.push({ text: `History: ${contextData.history}` });
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        systemInstruction: INSTRUCTIONS[analysisType] || INSTRUCTIONS.repair,
        responseMimeType: "application/json",
        responseSchema: analysisType === 'repair' ? REPAIR_SCHEMA : GENERIC_SCHEMA,
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return { ...data, type: analysisType };
    }
    throw new Error("Empty response");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      type: analysisType,
      title: "Analysis Failed",
      subtitle: "Error",
      description: "We couldn't process the input. Please try again.",
      primaryListItems: [],
      secondaryListItems: []
    };
  }
};

export const askAssistant = async (userQuery: string, context: AnalysisResult): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const contextString = `Current Problem: ${context.title}\nDiagnosis: ${context.description}`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User Question: "${userQuery}"`,
      config: {
        systemInstruction: `You are a helpful voice assistant for Quick Fix. Briefly answer based on this context: ${contextString}`,
      }
    });
    return response.text || "I'm sorry, I didn't catch that.";
  } catch (error) {
    console.error("Assistant Error:", error);
    return "I'm having trouble connecting.";
  }
};
