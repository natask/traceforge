#!/usr/bin/env tsx

// Script to send test traces to TraceForge
// Usage: npm run send-test-trace

const ENDPOINT = 'http://localhost:3000/api/v1/traces';

function generateTraceId(): string {
  return Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function generateSpanId(): string {
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function createSpan(
  traceId: string,
  spanId: string,
  name: string,
  parentSpanId?: string,
  startOffset: number = 0,
  duration: number = 100
) {
  const now = Date.now();
  const startTime = (now + startOffset) * 1_000_000;
  const endTime = startTime + duration * 1_000_000;

  return {
    traceId,
    spanId,
    parentSpanId,
    name,
    kind: 1,
    startTimeUnixNano: startTime.toString(),
    endTimeUnixNano: endTime.toString(),
    attributes: [
      {
        key: 'operation.type',
        value: { stringValue: name.split(' ')[0].toLowerCase() },
      },
      {
        key: 'test.data',
        value: { stringValue: 'This is a test trace' },
      },
    ],
    events: [],
    status: { code: 1 },
  };
}

async function sendClaudeCodeTrace() {
  const traceId = generateTraceId();
  const rootSpanId = generateSpanId();
  const child1SpanId = generateSpanId();
  const child2SpanId = generateSpanId();
  const child3SpanId = generateSpanId();

  const trace = {
    resourceSpans: [
      {
        resource: {
          attributes: [
            {
              key: 'service.name',
              value: { stringValue: 'claude-code' },
            },
            {
              key: 'service.version',
              value: { stringValue: '1.0.0' },
            },
          ],
        },
        scopeSpans: [
          {
            spans: [
              createSpan(traceId, rootSpanId, 'Generate Response', undefined, 0, 500),
              createSpan(traceId, child1SpanId, 'Load Context', rootSpanId, 10, 100),
              createSpan(traceId, child2SpanId, 'API Call', rootSpanId, 120, 300),
              createSpan(traceId, child3SpanId, 'Format Response', rootSpanId, 430, 50),
            ],
          },
        ],
      },
    ],
  };

  console.log('Sending Claude Code test trace...');
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'claude-code-test',
    },
    body: JSON.stringify(trace),
  });

  const result = await response.json();
  console.log('Claude Code trace response:', result);
  return result;
}

async function sendGeminiCliTrace() {
  const traceId = generateTraceId();
  const rootSpanId = generateSpanId();
  const child1SpanId = generateSpanId();
  const child2SpanId = generateSpanId();

  const trace = {
    resourceSpans: [
      {
        resource: {
          attributes: [
            {
              key: 'service.name',
              value: { stringValue: 'gemini-cli' },
            },
            {
              key: 'service.version',
              value: { stringValue: '2.0.0' },
            },
          ],
        },
        scopeSpans: [
          {
            spans: [
              createSpan(traceId, rootSpanId, 'Execute Command', undefined, 0, 800),
              createSpan(traceId, child1SpanId, 'Parse Input', rootSpanId, 5, 50),
              createSpan(traceId, child2SpanId, 'Generate Code', rootSpanId, 60, 700),
            ],
          },
        ],
      },
    ],
  };

  console.log('Sending Gemini CLI test trace...');
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'gemini-cli-test',
    },
    body: JSON.stringify(trace),
  });

  const result = await response.json();
  console.log('Gemini CLI trace response:', result);
  return result;
}

async function sendComplexTrace() {
  const traceId = generateTraceId();
  const spans = [];

  // Create a root span
  const rootSpanId = generateSpanId();
  spans.push(createSpan(traceId, rootSpanId, 'Complex Operation', undefined, 0, 1000));

  // Create multiple levels of nested spans
  let offset = 10;
  for (let i = 0; i < 5; i++) {
    const parentSpanId = generateSpanId();
    spans.push(createSpan(traceId, parentSpanId, `Level 1 Operation ${i}`, rootSpanId, offset, 180));

    for (let j = 0; j < 3; j++) {
      const childSpanId = generateSpanId();
      spans.push(createSpan(traceId, childSpanId, `Level 2 Operation ${i}.${j}`, parentSpanId, offset + 10, 50));
      offset += 60;
    }
    offset += 20;
  }

  const trace = {
    resourceSpans: [
      {
        resource: {
          attributes: [
            {
              key: 'service.name',
              value: { stringValue: 'complex-service' },
            },
            {
              key: 'environment',
              value: { stringValue: 'test' },
            },
          ],
        },
        scopeSpans: [
          {
            spans,
          },
        ],
      },
    ],
  };

  console.log('Sending complex test trace...');
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(trace),
  });

  const result = await response.json();
  console.log('Complex trace response:', result);
  return result;
}

async function sendErrorTrace() {
  const traceId = generateTraceId();
  const rootSpanId = generateSpanId();
  const errorSpanId = generateSpanId();

  const trace = {
    resourceSpans: [
      {
        resource: {
          attributes: [
            {
              key: 'service.name',
              value: { stringValue: 'error-service' },
            },
          ],
        },
        scopeSpans: [
          {
            spans: [
              {
                ...createSpan(traceId, rootSpanId, 'Operation with Error', undefined, 0, 200),
                status: { code: 2, message: 'Internal server error' },
                events: [
                  {
                    name: 'exception',
                    timeUnixNano: (Date.now() * 1_000_000 + 100_000_000).toString(),
                    attributes: [
                      {
                        key: 'exception.type',
                        value: { stringValue: 'Error' },
                      },
                      {
                        key: 'exception.message',
                        value: { stringValue: 'Something went wrong!' },
                      },
                    ],
                  },
                ],
              },
              createSpan(traceId, errorSpanId, 'Failed Subprocess', rootSpanId, 50, 100),
            ],
          },
        ],
      },
    ],
  };

  console.log('Sending error test trace...');
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(trace),
  });

  const result = await response.json();
  console.log('Error trace response:', result);
  return result;
}

async function main() {
  try {
    console.log('TraceForge Test Trace Sender\n');

    await sendClaudeCodeTrace();
    await new Promise((resolve) => setTimeout(resolve, 500));

    await sendGeminiCliTrace();
    await new Promise((resolve) => setTimeout(resolve, 500));

    await sendComplexTrace();
    await new Promise((resolve) => setTimeout(resolve, 500));

    await sendErrorTrace();

    console.log('\nAll test traces sent successfully!');
    console.log('View them at: http://localhost:3000/traces');
  } catch (error) {
    console.error('Error sending traces:', error);
    process.exit(1);
  }
}

main();
