import { GoogleGenAI, Type } from "@google/genai";
import { DescriptionMode, AudioDescription } from "../types";
import { parseTimestampToSeconds } from "./videoUtils";

export const generateDescriptions = async (
  frames: string[],
  mode: DescriptionMode,
  videoUrl?: string
): Promise<AudioDescription[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let systemPrompt = `You are VisionVoice, an expert accessibility assistant. 
  Your goal is to generate audio descriptions for the blind that are vivid, cinematic, and concise.

  Style Guidelines:
  - Use evocative language with sensory details (lighting, colors, textures, atmosphere).
  - Limit output to at most 2 short sentences per timestamp.
  - Even for title screens, describe font styles, animations, and the mood of the background.
  - Output strictly in JSON format.`;

  switch (mode) {
    case DescriptionMode.DENSE:
      systemPrompt += ` Mode: DENSE. Provide frequent updates describing actions, subtle movements, and scene shifts.`;
      break;
    case DescriptionMode.MINIMAL:
      systemPrompt += ` Mode: MINIMAL. Focus only on essential visual context and major atmospheric changes.`;
      break;
    case DescriptionMode.EDUCATIONAL:
      systemPrompt += ` Mode: EDUCATIONAL. detailed explanation of on-screen text, diagrams, and visual structure.`;
      break;
  }

  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        timestamp: { type: Type.STRING },
        text: { type: Type.STRING }
      },
      required: ["timestamp", "text"]
    }
  };

  // YouTube Mode (No frames, just URL)
  if (videoUrl && frames.length === 0) {
    // Use Gemini 3 Pro for advanced reasoning/search
    const modelName = 'gemini-3-pro-preview'; 

    const prompt = `I need audio descriptions for the following YouTube video: ${videoUrl}.
    
    CRITICAL CONSTRAINT: Only analyze and describe the first 20 seconds of the video. Do not generate descriptions beyond the 00:20 mark.

    Since you cannot watch the video directly, use your knowledge or search tools to find visual details (trailers, scripts, detailed reviews).
    
    Style Request:
    - Be vivid and cinematic (e.g., "White serif letters fade in on a deep black background...").
    - Include sensory details like lighting and color tones.
    - Max 2 short sentences per entry.
    
    Return a JSON array where each object has "timestamp" (MM:SS) and "text" (description).
    `;

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          tools: [{ googleSearch: {} }], // Enable search to find video details
          responseMimeType: "application/json",
          responseSchema: schema
        }
      });

      const jsonText = response.text;
      if (!jsonText) throw new Error("No response from AI");
      const rawData = JSON.parse(jsonText) as { timestamp: string, text: string }[];
      
      return rawData.map(item => ({
        timestamp: item.timestamp,
        text: item.text,
        seconds: parseTimestampToSeconds(item.timestamp)
      })).sort((a, b) => a.seconds - b.seconds);
      
    } catch (error) {
      console.error("Gemini YouTube Analysis Error:", error);
      throw error;
    }
  }

  // Local File Mode (Frames analysis)
  const modelName = 'gemini-2.5-flash'; 
  
  // LIMIT TO FIRST 20 SECONDS
  // Assuming 1 FPS (default in videoUtils), we take the first 20 frames.
  // We'll take 22 to be safe with boundaries.
  const limitedFrames = frames.slice(0, 22);

  const maxFrames = 100;
  let framesToSend = limitedFrames;
  
  if (limitedFrames.length > maxFrames) {
    const step = Math.ceil(limitedFrames.length / maxFrames);
    framesToSend = limitedFrames.filter((_, i) => i % step === 0);
  }

  const imageParts = framesToSend.map(base64 => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: base64
    }
  }));

  const prompt = `Analyze these video frames, which cover the first 20 seconds of the video.
  Generate a chronological list of audio descriptions strictly for this segment.

  Style Request:
  - Be vivid and cinematic.
  - Describe lighting, color tones, and atmosphere (e.g., "A cold blue light washes over...").
  - Describe title screens with detail (font, background texture).
  - Keep it to 1-2 short sentences per timestamp.

  Return a JSON array where each object has "timestamp" (MM:SS format based on the video progress) and "text" (the description).
  Ensure timestamps are chronological.`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        role: 'user',
        parts: [...imageParts, { text: prompt }]
      },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI");

    const rawData = JSON.parse(jsonText) as { timestamp: string, text: string }[];
    
    return rawData.map(item => ({
      timestamp: item.timestamp,
      text: item.text,
      seconds: parseTimestampToSeconds(item.timestamp)
    })).sort((a, b) => a.seconds - b.seconds);

  } catch (error) {
    console.error("Gemini Frame Analysis Error:", error);
    throw error;
  }
};