import { GoogleGenAI } from "@google/genai";

// The platform provides the GEMINI_API_KEY environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const gemini = ai;

export const analyzeFoodTexture = async (base64Image: string, requiredLevel: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Use high-performance multimodal model
      contents: [
        {
          parts: [
            { text: `You are an IDDSI (International Dysphagia Diet Standardisation Initiative) specialist. 
Analyze the food in this image. 
Required Level: ${requiredLevel}.
Evaluate if the texture matches the required Level.
Respond with a JSON object:
{
  "detectedLevel": number,
  "isCompliant": boolean,
  "confidence": number (0-1),
  "explanation": "Brief clinical clinical explanation of the texture and why it matches or fails the Level ${requiredLevel} standard."
}` },
            { inlineData: { mimeType: "image/jpeg", data: base64Image } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini IDDSI Analysis failed:", error);
    throw error;
  }
};

export const getCareGuidance = async (query: string, context: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are Avenil Clinical Assistant. 
User query: ${query}
Patient context: ${JSON.stringify(context)}
Provide brief, professional, and actionable care guidance based on NDIS standards and best practices.`
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Guidance failed:", error);
    throw error;
  }
};

export const summarizeClinicalDocument = async (base64File: string, mimeType: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: `Analyze this clinical document (BSP, Medication Chart, or Care Plan). 
Extract key information relevant for a Support Worker's shift.
Provide a summary including:
1. Participant's primary needs.
2. Critical medication times and doses.
3. Behaviour support triggers and strategies.
4. Meal preparation and IDDSI requirements.

Respond with a JSON object:
{
  "summary": string,
  "medications": [{ "name": string, "time": string, "dose": string }],
  "behaviours": [{ "trigger": string, "strategy": string }],
  "dietary": { "iddsiLevel": string, "notes": string }
}` },
            { inlineData: { mimeType: mimeType, data: base64File } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Document Summary failed:", error);
    throw error;
  }
};

export const generateProgressNote = async (shiftData: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an expert NDIS Documentation Specialist. 
Generate a professional, audit-ready NDIS progress note based on the following shift data.
SHIFT DATA:
${JSON.stringify(shiftData, null, 2)}

Requirements:
1. Use strengths-based, professional language.
2. Structure with headings: Goals Addressed, Progress Observed, and Clinical Notes.
3. Reference specific tasks completed (medications, meals, etc).
4. Be concise but detailed enough for an audit trail.`
    });
    return response.text;
  } catch (error) {
    console.error("Progress Note Generation failed:", error);
    throw error;
  }
};
