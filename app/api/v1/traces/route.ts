import { NextRequest, NextResponse } from 'next/server';
import { storeTrace, type Span } from '@/lib/otel/storage';
import { extractApiKeyFromHeader, verifyApiKey } from '@/lib/api-keys';
import fs from 'fs/promises';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

async function validateApiKey(apiKey: string): Promise<{ valid: boolean; userId?: string; email?: string }> {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf-8');
    const usersData = JSON.parse(data);

    for (const user of usersData.users) {
      if (user.apiKey && await verifyApiKey(apiKey, user.apiKey)) {
        return { valid: true, userId: user.id, email: user.email };
      }
    }

    return { valid: false };
  } catch (error) {
    console.error('Error validating API key:', error);
    return { valid: false };
  }
}

// OTLP HTTP endpoint for receiving traces
export async function POST(request: NextRequest) {
  try {
    // Extract and validate API key
    const authHeader = request.headers.get('authorization');
    const apiKey = extractApiKeyFromHeader(authHeader);

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing or invalid Authorization header. Format: Bearer tf_xxxxx' },
        { status: 401 }
      );
    }

    const authResult = await validateApiKey(apiKey);

    if (!authResult.valid) {
      return NextResponse.json(
        { error: 'Invalid API key' },
        { status: 403 }
      );
    }

    const contentType = request.headers.get('content-type') || '';

    // Detect source from headers or user-agent
    let source: 'claude-code' | 'gemini-cli' | 'unknown' = 'unknown';
    const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';

    if (userAgent.includes('claude') || userAgent.includes('anthropic')) {
      source = 'claude-code';
    } else if (userAgent.includes('gemini')) {
      source = 'gemini-cli';
    }

    let spans: Span[] = [];

    // Handle different content types
    if (contentType.includes('application/json')) {
      const body = await request.json();

      // Handle OTLP JSON format
      if (body.resourceSpans) {
        // OTLP JSON format
        spans = parseOTLPJSON(body);
      } else if (Array.isArray(body)) {
        // Array of spans
        spans = body;
      } else if (body.spans) {
        // Direct spans object
        spans = body.spans;
      }
    } else if (contentType.includes('application/x-protobuf')) {
      // For protobuf, we need to decode it
      // This is a simplified version - in production you'd use protobuf decoder
      return NextResponse.json(
        { error: 'Protobuf format not yet fully implemented. Please use JSON format.' },
        { status: 501 }
      );
    }

    if (spans.length === 0) {
      return NextResponse.json(
        { error: 'No spans found in request' },
        { status: 400 }
      );
    }

    // Store the trace with user association
    const traceId = await storeTrace(spans, source, authResult.userId);

    return NextResponse.json({
      success: true,
      traceId,
      spansReceived: spans.length,
      userId: authResult.userId,
    });
  } catch (error) {
    console.error('Error processing trace:', error);
    return NextResponse.json(
      { error: 'Failed to process trace', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Parse OTLP JSON format
function parseOTLPJSON(data: any): Span[] {
  const spans: Span[] = [];

  if (!data.resourceSpans || !Array.isArray(data.resourceSpans)) {
    return spans;
  }

  for (const resourceSpan of data.resourceSpans) {
    const resource = resourceSpan.resource;
    const scopeSpans = resourceSpan.scopeSpans || [];

    for (const scopeSpan of scopeSpans) {
      const spanArray = scopeSpan.spans || [];

      for (const span of spanArray) {
        spans.push({
          traceId: span.traceId || '',
          spanId: span.spanId || '',
          parentSpanId: span.parentSpanId,
          name: span.name || 'unnamed',
          kind: span.kind,
          startTimeUnixNano: span.startTimeUnixNano || '0',
          endTimeUnixNano: span.endTimeUnixNano || '0',
          attributes: span.attributes || [],
          events: span.events || [],
          status: span.status,
          resource,
        });
      }
    }
  }

  return spans;
}

// OPTIONS for CORS
export async function OPTIONS(request: NextRequest) {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
