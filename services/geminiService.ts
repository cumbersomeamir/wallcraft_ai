
import { GoogleGenAI } from "@google/genai";
import { GenerationSettings } from "../types";
import { GEMINI_MODEL } from "../constants";

export const generateWallpaper = async (settings: GenerationSettings): Promise<string> => {
  // Always create a fresh instance as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Ensure the prompt is descriptive enough to trigger image generation
  // If the user provides a very short prompt, we wrap it to be more specific.
  const refinedPrompt = settings.prompt.length < 5 
    ? `A beautiful, high-quality artistic wallpaper representing the concept of "${settings.prompt}". Stunning colors, high resolution, professional photography style.`
    : `A high-quality 4K phone wallpaper featuring: ${settings.prompt}. Professional lighting, detailed textures, artistic composition.`;

  const parts: any[] = [{ text: refinedPrompt }];
  
  if (settings.referenceImage) {
    parts.push({
      inlineData: {
        data: settings.referenceImage.replace(/^data:image\/\w+;base64,/, ""),
        mimeType: "image/png"
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: { parts },
      config: {
        // Force the model to act as an image generator and not a conversational assistant
        systemInstruction: "You are a professional image generation model. Your sole purpose is to generate stunning, high-quality images based on the user's input. Do not respond with text. Do not ask for clarification. Simply generate the best possible visual representation of the prompt provided.",
        imageConfig: {
          aspectRatio: settings.aspectRatio,
        }
      },
    });

    const candidate = response.candidates?.[0];
    if (!candidate?.content?.parts) {
      const finishReason = candidate?.finishReason || 'UNKNOWN';
      throw new Error(`Generation stopped. Reason: ${finishReason}`);
    }

    let foundImage: string | null = null;
    let modelFeedback: string | null = null;

    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        foundImage = `data:image/png;base64,${part.inlineData.data}`;
        break;
      } else if (part.text) {
        modelFeedback = part.text;
      }
    }

    if (foundImage) {
      return foundImage;
    }

    // If the model gave us text instead of an image, it's likely a refusal or a dialogue attempt
    if (modelFeedback) {
      // If it's a refusal due to safety, we want a clean error.
      // If it's dialogue, we tell the user the prompt was too vague.
      if (modelFeedback.length > 100) {
        throw new Error("The model tried to talk instead of generating. Please try a more descriptive vibe.");
      }
      throw new Error(`Could not generate image: ${modelFeedback}`);
    }

    throw new Error("No image data found in response. Try a different description.");
  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    throw error;
  }
};
