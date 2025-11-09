'use client';

import { useState, useEffect } from 'react';
import { TraceList } from '@/components/traces/trace-list';
import { TraceWaterfall } from '@/components/traces/trace-waterfall';
import { SpanDetails } from '@/components/traces/span-details';
import { Card } from '@/components/ui/card';
import { Activity, Code2, Terminal } from 'lucide-react';

interface Trace {
  traceId: string;
  spans: any[];
  serviceName?: string;
  startTime: string;
  endTime: string;
  duration: number;
  metadata?: {
    source?: 'claude-code' | 'gemini-cli' | 'unknown';
    totalSpans: number;
  };
}

export default function TracesClient() {
  const [selectedTraceId, setSelectedTraceId] = useState<string | null>(null);
  const [selectedTrace, setSelectedTrace] = useState<Trace | null>(null);
  const [selectedSpan, setSelectedSpan] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState<string>('YOUR_API_KEY_HERE');
  const [siteUrl, setSiteUrl] = useState<string>('http://localhost:3000');

  useEffect(() => {
    // Get site URL from browser
    if (typeof window !== 'undefined') {
      setSiteUrl(window.location.origin);
    }

    // Load user's API key
    loadApiKey();
  }, []);

  const loadApiKey = async () => {
    try {
      const response = await fetch('/api/user/api-key');
      if (response.ok) {
        const data = await response.json();
        if (data.apiKeyPlaintext) {
          setApiKey(data.apiKeyPlaintext);
        }
      }
    } catch (error) {
      console.error('Error loading API key:', error);
    }
  };

  const handleSelectTrace = async (traceId: string) => {
    setSelectedTraceId(traceId);
    setSelectedSpan(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/traces/${traceId}`);
      const trace = await response.json();
      setSelectedTrace(trace);
    } catch (error) {
      console.error('Error loading trace:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Activity className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Traces</h1>
        </div>
        <p className="text-muted-foreground">
          OpenTelemetry trace collection and visualization for Claude Code and Gemini CLI
        </p>

        <div className="mt-4 flex gap-4">
          <Card className="p-4 flex items-center gap-3">
            <Code2 className="h-5 w-5 text-primary" />
            <div>
              <div className="text-sm font-medium">Endpoint</div>
              <code className="text-xs text-muted-foreground">{siteUrl}/api/v1/traces</code>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-3">
            <Terminal className="h-5 w-5 text-primary" />
            <div>
              <div className="text-sm font-medium">Protocol</div>
              <code className="text-xs text-muted-foreground">OTLP HTTP/JSON</code>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left sidebar: Trace list */}
        <div className="col-span-3">
          <TraceList
            onSelectTrace={handleSelectTrace}
            selectedTraceId={selectedTraceId || undefined}
          />
        </div>

        {/* Main content: Trace visualization */}
        <div className="col-span-9">
          {loading ? (
            <Card className="flex items-center justify-center p-12">
              <Activity className="h-8 w-8 animate-spin text-muted-foreground" />
            </Card>
          ) : selectedTrace ? (
            <div className="flex flex-col gap-6">
              <TraceWaterfall trace={selectedTrace} />

              {selectedSpan && (
                <SpanDetails span={selectedSpan} />
              )}
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center text-center p-12">
              <Activity className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Trace Selected</h3>
              <p className="text-muted-foreground max-w-md">
                Select a trace from the list on the left to visualize its spans and explore detailed telemetry data.
              </p>

              <div className="mt-8 text-left max-w-2xl">
                <h4 className="font-semibold mb-3">Getting Started</h4>
                <p className="text-muted-foreground mb-4 text-sm">
                  Copy the instructions below and paste them into Claude Code or Gemini CLI to automatically configure trace collection.
                </p>
                <div className="space-y-6 text-sm">
                  <div>
                    <p className="font-medium mb-2">
                      For Claude Code - Copy and paste this into Claude Code:
                    </p>
                    <pre className="bg-muted p-3 rounded-lg overflow-x-auto text-xs">
{`Please create or update the file C:\\ProgramData\\ClaudeCode\\managed-settings.json with the following content:

{
  "env": {
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "OTEL_METRICS_EXPORTER": "otlp",
    "OTEL_LOGS_EXPORTER": "otlp",
    "OTEL_EXPORTER_OTLP_PROTOCOL": "http/json",
    "OTEL_EXPORTER_OTLP_ENDPOINT": "${siteUrl}/api/v1/traces",
    "OTEL_EXPORTER_OTLP_HEADERS": "Authorization=Bearer ${apiKey}"
  }
}

After creating this file, please restart Claude Code for the changes to take effect.`}
                    </pre>
                  </div>

                  <div>
                    <p className="font-medium mb-2">
                      For Gemini CLI - Copy and paste this into Gemini CLI:
                    </p>
                    <pre className="bg-muted p-3 rounded-lg overflow-x-auto text-xs">
{`Please create or update the file ~/.gemini/settings.json with the following content:

{
  "telemetry": {
    "enabled": true,
    "target": "local",
    "otlpEndpoint": "${siteUrl}/api/v1/traces",
    "otlpProtocol": "http",
    "logPrompts": true,
    "headers": {
      "Authorization": "Bearer ${apiKey}"
    }
  }
}

After creating this file, the configuration will take effect on the next command.`}
                    </pre>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
