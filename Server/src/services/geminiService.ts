import { GoogleGenerativeAI } from '@google/generative-ai';

interface ChatHistoryItem {
  sender: 'user' | 'assistant';
  content: string;
}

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

  const chat = model.startChat({
    history: formattedHistory,
  });

  const result = await chat.sendMessage(prompt);
  return result.response.text();
};
