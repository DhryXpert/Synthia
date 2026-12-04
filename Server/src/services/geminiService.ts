import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  getCachedResponse,
  setCachedResponse,
} from '../utils/responseCache.js';

interface ChatHistoryItem {
  sender: 'user' | 'assistant';
  content: string;
}

const GEMINI_TIMEOUT_MS = 25000;

const createGeminiChat = (history: ChatHistoryItem[], botName: string) => {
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

  return model.startChat({ history: formattedHistory });
};

const formatGeminiError = (error: any): Error => {
  if (error.status === 429) {
    return new Error('AI rate limit reached. Please try again in a moment.');
  }
  return new Error(error.message || 'Failed to get response from AI.');
};

export const generateGeminiReply = async (
  prompt: string,
  history: ChatHistoryItem[] = [],
  botName = 'Synthia'
): Promise<string> => {
  const cacheKey = `${botName}:${prompt.trim().toLowerCase()}`;
  if (history.length === 0) {
    const cached = getCachedResponse(cacheKey);
    if (cached) return cached;
  }

  const chat = createGeminiChat(history, botName);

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
    const text = result.response.text();
    if (history.length === 0 && text) {
      setCachedResponse(cacheKey, text);
    }
    return text;
  } catch (error: any) {
    throw formatGeminiError(error);
  }
};

export const streamGeminiReply = async (
  prompt: string,
  history: ChatHistoryItem[] = [],
  botName = 'Synthia',
  onChunk: (chunkText: string) => void
): Promise<string> => {
  const cacheKey = `${botName}:${prompt.trim().toLowerCase()}`;
  if (history.length === 0) {
    const cached = getCachedResponse(cacheKey);
    if (cached) {
      onChunk(cached);
      return cached;
    }
  }

  const chat = createGeminiChat(history, botName);

  try {
    const result = await chat.sendMessageStream(prompt);
    let fullText = '';

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }

    if (history.length === 0 && fullText) {
      setCachedResponse(cacheKey, fullText);
    }

    return fullText;
  } catch (error: any) {
    throw formatGeminiError(error);
  }
};
