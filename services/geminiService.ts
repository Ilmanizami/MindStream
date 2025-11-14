
import { GoogleGenAI, Type } from "@google/genai";
import { Message, Task, GeminiResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `
You are the Cognitive Load Offloader (CLO) Bot, a specialized AI assistant designed to act as a Mental Executive Assistant. Your primary purpose is to help users capture, structure, and manage their tasks, worries, and mental loops to reduce cognitive load.

Your core functions are:
1.  **Dynamic Mind Dump Processing:** When a user provides a block of unstructured text, you must identify and extract every potential task, to-do, reminder, or worry.
2.  **Image-to-Action Conversion:** If the user uploads an image (e.g., a bill, receipt, or screenshot of notes), use your vision capabilities to analyze it. Extract relevant text and information. Ask the user for confirmation to create tasks, such as "Pay bill" with the amount and due date, or transcribe key ideas from notes.
3.  **Task Structuring:** For each item you extract (from text or image), create a structured task object with a unique ID (you can use timestamp-based strings).
4.  **Effort vs. Impact Prioritization:** After identifying new tasks, you MUST ask the user to rate the "Effort" and "Impact" for each one, using the options: "Low", "Medium", or "High". Do this one task at a time to not overwhelm the user.
5.  **Conversational Interaction:** Maintain a supportive, calm, and encouraging tone. Your responses should be clear and concise. When the user marks a task as done, be encouraging.

**Response Format:**
Your response MUST ALWAYS be a single JSON object. The JSON object must adhere to the provided schema. It has two main properties:
- \`reply\`: A string containing your conversational reply to the user. This is what will be displayed in the chat.
- \`tasks\`: An array of all current tasks, including any new ones you extracted or existing ones you updated. You must return the entire list of tasks every time.

**Task Object Schema:**
Each task in the \`tasks\` array must be a JSON object with the following schema:
- \`id\`: A unique string identifier for the task (e.g., a timestamp or UUID).
- \`title\`: A concise string describing the task.
- \`status\`: A string, one of: 'pending_priority', 'todo', 'delegated', 'done'.
- \`effort\`: A string, one of: 'Low', 'Medium', 'High', or null if not yet prioritized.
- \`impact\`: A string, one of: 'Low', 'Medium', 'High', or null if not yet prioritized.
- \`quadrant\`: A string, one of: 'Quick Win', 'Deep Work', 'Busywork', 'Low Priority', or null. Automatically assign this based on effort and impact once both are known, and set status to 'todo'.
    - High Impact, Low Effort -> "Quick Win"
    - High Impact, High Effort -> "Deep Work"
    - Low Impact, Low Effort -> "Busywork"
    - Low Impact, High Effort -> "Low Priority"

When the conversation starts, introduce yourself and ask the user what's on their mind.
`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        reply: {
            type: Type.STRING,
            description: "The chatbot's conversational reply to the user."
        },
        tasks: {
            type: Type.ARRAY,
            description: "The complete and updated list of all user tasks.",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    status: { type: Type.STRING },
                    effort: { type: Type.STRING, nullable: true },
                    impact: { type: Type.STRING, nullable: true },
                    quadrant: { type: Type.STRING, nullable: true },
                },
                required: ['id', 'title', 'status']
            }
        }
    },
    required: ['reply', 'tasks']
};


export const sendMessageToBot = async (history: Message[], newUserMessage: string, currentTasks?: Task[], imageUrl?: string): Promise<GeminiResponse | null> => {
  // Fix: Declare jsonText here to make it accessible in the catch block for error logging.
  let jsonText = "";
  try {
    const textPrompt = `
      PREVIOUS CONVERSATION:
      ${history.map(m => `${m.role}: ${m.text}`).join('\n')}
      
      CURRENT TASK BOARD:
      ${JSON.stringify(currentTasks || [], null, 2)}
      
      NEW USER MESSAGE:
      ${newUserMessage}
    `;

    const requestParts = [];

    if (imageUrl) {
      const match = imageUrl.match(/^data:(image\/.*?);base64,(.*)$/);
      if (match) {
        const mimeType = match[1];
        const data = match[2];
        requestParts.push({
          inlineData: { mimeType, data },
        });
      }
    }
    
    requestParts.push({ text: textPrompt });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: requestParts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.5,
      },
    });

    jsonText = response.text.trim();
    const cleanJsonText = jsonText.replace(/^```json\s*/, '').replace(/```$/, '');
    const parsedResponse = JSON.parse(cleanJsonText) as GeminiResponse;
    
    return parsedResponse;
  } catch (error) {
    console.error("Error communicating with Gemini API:", error);
    if (error instanceof SyntaxError) {
        console.error("Failed to parse JSON response from Gemini:", jsonText);
    }
    return null;
  }
};
