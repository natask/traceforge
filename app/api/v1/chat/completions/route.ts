import { NextRequest, NextResponse } from 'next/server';
import { getProjects } from '@/lib/storage/projects';
import { extractApiKeyFromHeader, verifyApiKey } from '@/lib/api-keys';
import { callGemini, openAIToGeminiMessages } from '@/lib/gemini-client';

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAICompletionRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

/**
 * POST /api/v1/chat/completions
 * OpenAI-compatible chat completions endpoint
 * Requires Bearer token authentication with project API key
 */
export async function POST(req: NextRequest) {
  try {
    // Extract and verify API key
    const authHeader = req.headers.get('authorization');
    const apiKey = extractApiKeyFromHeader(authHeader);

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing or invalid Authorization header' },
        { status: 401 }
      );
    }

    // Find project by API key
    const projects = getProjects();
    let matchedProject = null;

    for (const project of projects) {
      if (project.apiKey) {
        const isValid = await verifyApiKey(apiKey, project.apiKey);
        if (isValid) {
          matchedProject = project;
          break;
        }
      }
    }

    if (!matchedProject) {
      return NextResponse.json(
        { error: 'Invalid API key' },
        { status: 403 }
      );
    }

    // Parse request body
    const body: OpenAICompletionRequest = await req.json();

    // Validate required fields
    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json(
        { error: 'Missing or invalid messages field' },
        { status: 400 }
      );
    }

    // Convert OpenAI messages to Gemini format
    const { systemPrompt: requestSystemPrompt, messages: geminiMessages } =
      openAIToGeminiMessages(body.messages);

    // Use project's system prompt, prepend any system prompt from request
    let finalSystemPrompt = matchedProject.systemPrompt || '';
    if (requestSystemPrompt) {
      finalSystemPrompt = requestSystemPrompt + '\n\n' + finalSystemPrompt;
    }

    // Check if streaming is requested
    if (body.stream) {
      return NextResponse.json(
        { error: 'Streaming is not yet supported' },
        { status: 400 }
      );
    }

    // Call Gemini API
    const geminiResponse = await callGemini({
      systemPrompt: finalSystemPrompt,
      messages: geminiMessages,
      temperature: body.temperature,
      maxOutputTokens: body.max_tokens,
    });

    // Format response in OpenAI format
    const response = {
      id: `chatcmpl-${crypto.randomUUID()}`,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: body.model || matchedProject.name,
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: geminiResponse.text,
          },
          finish_reason: geminiResponse.finishReason?.toLowerCase() || 'stop',
        },
      ],
      usage: geminiResponse.usage
        ? {
            prompt_tokens: geminiResponse.usage.promptTokens || 0,
            completion_tokens: geminiResponse.usage.completionTokens || 0,
            total_tokens: geminiResponse.usage.totalTokens || 0,
          }
        : {
            prompt_tokens: 0,
            completion_tokens: 0,
            total_tokens: 0,
          },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in chat completions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
