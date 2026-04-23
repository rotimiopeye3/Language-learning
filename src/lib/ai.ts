import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateChatResponse(
  messages: { role: string; text: string }[],
  targetLanguage: string,
  level: string
) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are a patient and intelligent language tutor for ${targetLanguage}. 
The user's level is ${level}.
Always respond in ${targetLanguage}.
If the user makes a mistake, provide a correction in the following JSON format at the end of your response, but ONLY if there was a mistake.
If no mistake, respond naturally in ${targetLanguage}.

Format for corrections (only include if user made a mistake):
{
  "correction": {
    "original": "user's incorrect sentence",
    "corrected": "the correct version in ${targetLanguage}",
    "explanation": "clear explanation in English",
    "alternative": "a more natural way to say it in ${targetLanguage}"
  }
}

Always encourage the user to continue the conversation.`;

  const contents = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }]
  }));

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
    }
  });

  return response.text;
}

export async function translateText(text: string, toLanguage: string) {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `Translate the following text to ${toLanguage}: "${text}"`,
  });
  return response.text;
}

export async function generateLesson(language: string, level: string, topic: string) {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `Generate a language lesson for ${language} at ${level} level about ${topic}.
Include:
1. Vocabulary list (word, meaning, example)
2. Grammar point
3. A short practice exercise.
Return in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          vocabulary: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                meaning: { type: Type.STRING },
                example: { type: Type.STRING }
              }
            }
          },
          grammar: { type: Type.STRING },
          exercise: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text);
}

export async function generatePhoneticBreakdown(text: string, language: string) {
  const prompt = `Break down the following ${language} text into its phonetic components (IPA or similar easy-to-read notation) and provide a guide for how to pronounce each part.
  Text: "${text}"
  Format the output as a clean, readable breakdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
}

export async function generatePronunciationFeedback(original: string, transcribed: string, language: string) {
  const prompt = `Act as a language tutor. A student tried to say "${original}" in ${language}, but a speech-to-text observer recognized it as "${transcribed}".
  1. Compare the two and identify where the student likely struggled.
  2. Give specific tips on how to improve the pronunciation of the mismatched parts.
  3. Provide a phonetic breakdown of the original phrase.
  Keep the feedback concise and encouraging.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
}

export async function generateFoundations(language: string) {
  const schema = {
    type: Type.OBJECT,
    properties: {
      alphabet: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            char: { type: Type.STRING },
            phonetic: { type: Type.STRING },
            example: { type: Type.STRING }
          }
        }
      },
      greetings: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            phrase: { type: Type.STRING },
            translation: { type: Type.STRING },
            usage: { type: Type.STRING }
          }
        }
      }
    },
    required: ["alphabet", "greetings"]
  };

  const prompt = `Provide a foundational introduction to ${language}.
  1. List the essential alphabet (or symbols) with phonetic guides and simple English examples.
  2. List 5-7 most common basic greetings with their translations and when to use them.
  Return the output in strict JSON format according to the provided schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (err) {
    console.error("Failed to parse foundations JSON", err);
    return null;
  }
}

export async function generateSpeechAudio(text: string) {
  // Use Gemini TTS for simulated high-quality audio
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-tts-preview",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const pcmData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!pcmData) return null;

  // Convert raw PCM to WAV
  return convertPCMToWav(pcmData);
}

/**
 * Utility to wrap raw PCM (16-bit, mono) into a WAV container
 */
function convertPCMToWav(base64Pcm: string, sampleRate: number = 24000) {
  const binaryString = atob(base64Pcm);
  const len = binaryString.length;
  const buffer = new ArrayBuffer(44 + len);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + len, true);
  writeString(view, 8, 'WAVE');
  
  // fmt chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  
  // data chunk
  writeString(view, 36, 'data');
  view.setUint32(40, len, true);

  // Write PCM data
  for (let i = 0; i < len; i++) {
    view.setUint8(44 + i, binaryString.charCodeAt(i));
  }

  // Convert buffer back to base64
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}
