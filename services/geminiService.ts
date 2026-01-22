
import { GoogleGenAI, Type } from "@google/genai";
import { PlacementInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTemplate = async (base64Image: string): Promise<PlacementInfo> => {
  // Strip metadata from base64 if present
  const base64Data = base64Image.split(',')[1] || base64Image;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/png",
            data: base64Data,
          },
        },
        {
          text: "Analyze this certificate template. Identify the ideal position for the recipient's name. Return the coordinates as horizontal (x) and vertical (y) percentages (0-100). Also suggest a font size (as % of total image height) and a suitable hex color that matches the design. Return ONLY the JSON object.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          x: { type: Type.NUMBER, description: "Horizontal center as percentage (0-100)" },
          y: { type: Type.NUMBER, description: "Vertical center as percentage (0-100)" },
          fontSize: { type: Type.NUMBER, description: "Font size as percentage of image height (1-10)" },
          color: { type: Type.STRING, description: "Hex color code" },
          fontFamily: { type: Type.STRING, description: "Suggested font style (serif or sans-serif)" }
        },
        required: ["x", "y", "fontSize", "color"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text);
    return {
      x: result.x || 50,
      y: result.y || 50,
      fontSize: result.fontSize || 5,
      color: result.color || "#000000",
      fontFamily: result.fontFamily || "serif"
    };
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return { x: 50, y: 50, fontSize: 5, color: "#000000", fontFamily: "serif" };
  }
};
