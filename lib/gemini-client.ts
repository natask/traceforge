import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

// Hardcoded model - using Gemini 2.0 Flash Thinking
const MODEL_NAME = 'gemini-2.0-flash-thinking-exp-01-21';

export interface GeminiChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiChatRequest {
  systemPrompt?: string;
  messages: GeminiChatMessage[];
  temperature?: number;
  maxOutputTokens?: number;
}

export interface GeminiChatResponse {
  text: string;
  finishReason?: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

/**
 * Call Gemini API with chat messages and optional system prompt
 */
export async function callGemini(
  request: GeminiChatRequest
): Promise<GeminiChatResponse> {
  try {
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      systemInstruction: request.systemPrompt,
    });

    // Convert messages to Gemini format
    const history = request.messages.slice(0, -1).map((msg) => ({
      role: msg.role,
      parts: msg.parts,
    }));

    const lastMessage = request.messages[request.messages.length - 1];

    const chat = model.startChat({
      history,
      generationConfig: {
        temperature: request.temperature ?? 0.7,
        maxOutputTokens: request.maxOutputTokens ?? 2048,
      },
    });

    const result = await chat.sendMessage(lastMessage.parts[0].text);
    const response = result.response;
    const text = response.text();

    // Extract usage information if available
    const usage = response.usageMetadata ? {
      promptTokens: response.usageMetadata.promptTokenCount,
      completionTokens: response.usageMetadata.candidatesTokenCount,
      totalTokens: response.usageMetadata.totalTokenCount,
    } : undefined;

    return {
      text,
      finishReason: response.candidates?.[0]?.finishReason,
      usage,
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to call Gemini API');
  }
}

/**
 * Convert OpenAI messages to Gemini format
 */
export function openAIToGeminiMessages(
  messages: Array<{ role: string; content: string }>
): { systemPrompt?: string; messages: GeminiChatMessage[] } {
  let systemPrompt: string | undefined;
  const geminiMessages: GeminiChatMessage[] = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      // Combine all system messages into one
      systemPrompt = systemPrompt
        ? `${systemPrompt}\n\n${msg.content}`
        : msg.content;
    } else if (msg.role === 'user') {
      geminiMessages.push({
        role: 'user',
        parts: [{ text: msg.content }],
      });
    } else if (msg.role === 'assistant') {
      geminiMessages.push({
        role: 'model',
        parts: [{ text: msg.content }],
      });
    }
  }

  return { systemPrompt, messages: geminiMessages };
}
