import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const diagnoseSymptoms = async (age: number, symptoms: string) => {
  const prompt = `You are an AI medical assistant for rural health workers. Analyze symptoms and return disease, urgency, and recommendation. Prioritize life-threatening conditions.
  
  Patient Age: ${age}
  Symptoms: ${symptoms}
  
  Return the result in JSON format.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          disease: { type: Type.STRING },
          urgency: { type: Type.STRING, description: "LOW, MEDIUM, or CRITICAL" },
          recommendation: { type: Type.STRING }
        },
        required: ["disease", "urgency", "recommendation"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const detectMalnutrition = async (base64Image: string) => {
  const prompt = `Analyze this image of a child for signs of malnutrition (thin limbs, visible bones, swollen belly). 
  Return the risk level (LOW, MEDIUM, HIGH), confidence percentage, and a simple explanation.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING, description: "LOW, MEDIUM, or HIGH" },
          confidence: { type: Type.NUMBER },
          explanation: { type: Type.STRING }
        },
        required: ["riskLevel", "confidence", "explanation"]
      }
    }
  });

  return JSON.parse(response.text);
};
