'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Copy, Check, Key, RefreshCw, Terminal, Code2, AlertCircle } from 'lucide-react';

export default function SettingsPage() {
  const [apiKeyPlaintext, setApiKeyPlaintext] = useState<string>('');
  const [apiKeyMasked, setApiKeyMasked] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [siteUrl, setSiteUrl] = useState('');

  useEffect(() => {
    // Get site URL from browser
    if (typeof window !== 'undefined') {
      setSiteUrl(window.location.origin);
    }

    // Load current API key status
    loadApiKey();
  }, []);

  const loadApiKey = async () => {
    try {
      const response = await fetch('/api/user/api-key');
      if (response.ok) {
        const data = await response.json();
        if (data.apiKeyPlaintext) {
          setApiKeyPlaintext(data.apiKeyPlaintext);
          setApiKeyMasked(data.apiKeyMasked);
        }
      }
    } catch (error) {
      console.error('Error loading API key:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const claudeCodeConfig = {
    windows: `{
  "env": {
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "OTEL_METRICS_EXPORTER": "otlp",
    "OTEL_LOGS_EXPORTER": "otlp",
    "OTEL_EXPORTER_OTLP_PROTOCOL": "http/json",
    "OTEL_EXPORTER_OTLP_ENDPOINT": "${siteUrl}/api/v1/traces",
    "OTEL_EXPORTER_OTLP_HEADERS": "Authorization=Bearer ${apiKeyPlaintext}"
  }
}`,
    path: 'C:\\ProgramData\\ClaudeCode\\managed-settings.json',
  };

  const geminiCliConfig = {
    config: `{
  "telemetry": {
    "enabled": true,
    "target": "local",
    "otlpEndpoint": "${siteUrl}/api/v1/traces",
    "otlpProtocol": "http",
    "logPrompts": true,
    "headers": {
      "Authorization": "Bearer ${apiKeyPlaintext}"
    }
  }
}`,
    path: '~/.gemini/settings.json',
  };

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Manage your API keys and configure trace collection from Claude Code and Gemini CLI
        </p>
      </div>

      {/* API Key Section */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Key className="h-5 w-5" />
          <h2 className="text-xl font-semibold">API Key</h2>
        </div>

        {loading ? (
          <div className="text-muted-foreground">Loading...</div>
        ) : apiKeyPlaintext ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">Your API Key</label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={apiKeyPlaintext}
                  readOnly
                  className="font-mono"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(apiKeyPlaintext, -1)}
                >
                  {copiedIndex === -1 ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                This key was automatically generated when you created your account.
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Your API key was not found. Please contact support.
            </p>
          </div>
        )}
      </Card>

      {/* Configuration Instructions */}
      {apiKeyPlaintext && (
        <Card className="p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Configuration</h2>
            <p className="text-muted-foreground">
              Copy and paste the configuration below into your tool's settings file
            </p>
          </div>

          <Tabs defaultValue="claude-code" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="claude-code">
                <Code2 className="h-4 w-4 mr-2" />
                Claude Code
              </TabsTrigger>
              <TabsTrigger value="gemini-cli">
                <Terminal className="h-4 w-4 mr-2" />
                Gemini CLI
              </TabsTrigger>
            </TabsList>

            <TabsContent value="claude-code" className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Configuration File</label>
                  <Badge variant="outline">{claudeCodeConfig.path}</Badge>
                </div>
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                    {claudeCodeConfig.windows}
                  </pre>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(claudeCodeConfig.windows, 0)}
                  >
                    {copiedIndex === 0 ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="text-sm space-y-2">
                <p className="font-medium">Steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Create or edit the file at the path shown above</li>
                  <li>Paste the configuration</li>
                  <li>Restart Claude Code completely</li>
                  <li>Use Claude Code normally - traces will appear automatically!</li>
                </ol>
              </div>
            </TabsContent>

            <TabsContent value="gemini-cli" className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Configuration File</label>
                  <Badge variant="outline">{geminiCliConfig.path}</Badge>
                </div>
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                    {geminiCliConfig.config}
                  </pre>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(geminiCliConfig.config, 1)}
                  >
                    {copiedIndex === 1 ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="text-sm space-y-2">
                <p className="font-medium">Steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Open or create `~/.gemini/settings.json`</li>
                  <li>Add the telemetry section (merge with existing settings)</li>
                  <li>Save the file</li>
                  <li>Restart your terminal</li>
                  <li>Use Gemini CLI - traces will appear automatically!</li>
                </ol>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}
    </div>
  );
}
