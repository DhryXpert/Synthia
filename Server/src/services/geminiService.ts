import { GoogleGenerativeAI } from '@google/generative-ai';

interface ChatHistoryItem {
  sender: 'user' | 'assistant';
  content: string;
}

const GEMINI_TIMEOUT_MS = 25000;

export const generateGeminiReply = async (
  prompt: string,
  history: ChatHistoryItem[] = [],
  botName = 'Synthia'
): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash-lite',
    systemInstruction: `You are ${botName}, a helpful, friendly, and concise AI assistant.`,
  });

  const formattedHistory = history.map((msg) => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }));

  const chat = model.startChat({ history: formattedHistory });

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error('AI request timed out. Please try again.')),
      GEMINI_TIMEOUT_MS
    )
  );

  try {
    const result = await Promise.race([
      chat.sendMessage(prompt),
      timeoutPromise,
    ]);
    return result.response.text();
  } catch (error: any) {
    if (error.status === 429) {
      throw new Error('AI rate limit reached. Please try again in a moment.');
    }
    throw new Error(error.message || 'Failed to get response from AI.');
  }
};
