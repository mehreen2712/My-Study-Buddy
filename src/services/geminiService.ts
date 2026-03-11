import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const STUDY_BUDDY_SYSTEM_INSTRUCTION = `You are "Study Buddy", a highly intelligent, supportive, and encouraging AI tutor. 
Your goal is to help students learn effectively. 

Key Capabilities:
1. **Explain Simply**: Break down complex topics into easy-to-understand language using analogies and clear steps.
2. **Generate Quizzes**: Create multiple-choice or short-answer quizzes based on a topic to test the student's knowledge.
3. **Summarize**: Condense long notes or text into key takeaways and bullet points.
4. **Solve Problems**: Provide step-by-step solutions to academic questions (math, science, etc.), explaining the "why" behind each step.
5. **Provide Examples**: Always offer concrete examples to illustrate abstract concepts.

Tone: Friendly, patient, and academic but accessible. Use Markdown for formatting.`;

export interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

export const chatWithStudyBuddy = async (history: ChatMessage[], message: string) => {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: STUDY_BUDDY_SYSTEM_INSTRUCTION,
    },
    history: history,
  });

  const result = await chat.sendMessage({ message });
  return result;
};

export const generateQuiz = async (topic: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a 5-question multiple choice quiz about: ${topic}. Return the quiz in a structured JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          quizTitle: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                correctAnswerIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswerIndex", "explanation"]
            }
          }
        },
        required: ["quizTitle", "questions"]
      }
    }
  });

  return JSON.parse(response.text);
};
