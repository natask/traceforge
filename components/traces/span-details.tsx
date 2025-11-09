'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Clock, Tag, AlertCircle, Info } from 'lucide-react';

interface Span {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  kind?: number;
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  attributes?: Array<{ key: string; value: any }>;
  events?: Array<any>;
  status?: { code: number; message?: string };
  resource?: {
    attributes: Array<{ key: string; value: any }>;
  };
}

interface SpanDetailsProps {
  span: Span;
}

function formatValue(value: any): string {
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.intValue !== undefined) return value.intValue.toString();
  if (value.doubleValue !== undefined) return value.doubleValue.toString();
  if (value.boolValue !== undefined) return value.boolValue.toString();
  if (value.arrayValue !== undefined) {
    return JSON.stringify(value.arrayValue, null, 2);
  }
  if (value.kvlistValue !== undefined) {
    return JSON.stringify(value.kvlistValue, null, 2);
  }
  return JSON.stringify(value);
}

export function SpanDetails({ span }: SpanDetailsProps) {
  const duration = Number((BigInt(span.endTimeUnixNano) - BigInt(span.startTimeUnixNano)) / BigInt(1000000));
  const startTime = new Date(Number(BigInt(span.startTimeUnixNano) / BigInt(1000000))).toISOString();

  const spanKindLabels: Record<number, string> = {
    0: 'UNSPECIFIED',
    1: 'INTERNAL',
    2: 'SERVER',
    3: 'CLIENT',
    4: 'PRODUCER',
    5: 'CONSUMER',
  };

  const statusCodeLabels: Record<number, { label: string; color: string }> = {
    0: { label: 'UNSET', color: 'secondary' },
    1: { label: 'OK', color: 'default' },
    2: { label: 'ERROR', color: 'destructive' },
  };

  return (
    <Card>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">{span.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">Span ID: {span.spanId}</p>
          </div>
          {span.status && (
            <Badge variant={statusCodeLabels[span.status.code]?.color as any || 'secondary'}>
              {statusCodeLabels[span.status.code]?.label || 'UNKNOWN'}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Duration
            </div>
            <div className="font-mono text-sm">{duration.toFixed(2)}ms</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground">Start Time</div>
            <div className="font-mono text-xs">{startTime}</div>
          </div>
          {span.kind !== undefined && (
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground">Kind</div>
              <Badge variant="outline">{spanKindLabels[span.kind] || 'UNKNOWN'}</Badge>
            </div>
          )}
          {span.parentSpanId && (
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground">Parent Span</div>
              <div className="font-mono text-xs">{span.parentSpanId}</div>
            </div>
          )}
        </div>

        <Separator className="my-4" />

        <Tabs defaultValue="attributes" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="attributes">
              <Tag className="h-4 w-4 mr-2" />
              Attributes
            </TabsTrigger>
            <TabsTrigger value="events">
              <Info className="h-4 w-4 mr-2" />
              Events ({span.events?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="resource">
              Resource
            </TabsTrigger>
          </TabsList>

          <TabsContent value="attributes" className="mt-4">
            <ScrollArea className="h-[300px]">
              {span.attributes && span.attributes.length > 0 ? (
                <div className="space-y-2">
                  {span.attributes.map((attr, idx) => (
                    <div key={idx} className="border rounded-lg p-3 bg-muted/30">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-sm break-all">{attr.key}</span>
                        <Badge variant="outline" className="text-xs">
                          {typeof formatValue(attr.value)}
                        </Badge>
                      </div>
                      <pre className="mt-2 text-xs text-muted-foreground overflow-x-auto">
                        {formatValue(attr.value)}
                      </pre>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No attributes
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="events" className="mt-4">
            <ScrollArea className="h-[300px]">
              {span.events && span.events.length > 0 ? (
                <div className="space-y-3">
                  {span.events.map((event, idx) => (
                    <div key={idx} className="border rounded-lg p-3 bg-muted/30">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">{event.name}</span>
                      </div>
                      {event.timeUnixNano && (
                        <div className="text-xs text-muted-foreground mb-2">
                          {new Date(Number(BigInt(event.timeUnixNano) / BigInt(1000000))).toISOString()}
                        </div>
                      )}
                      {event.attributes && event.attributes.length > 0 && (
                        <div className="space-y-1 mt-2">
                          {event.attributes.map((attr: any, attrIdx: number) => (
                            <div key={attrIdx} className="text-xs">
                              <span className="font-medium">{attr.key}:</span>{' '}
                              <span className="text-muted-foreground">{formatValue(attr.value)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No events
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="resource" className="mt-4">
            <ScrollArea className="h-[300px]">
              {span.resource?.attributes && span.resource.attributes.length > 0 ? (
                <div className="space-y-2">
                  {span.resource.attributes.map((attr, idx) => (
                    <div key={idx} className="border rounded-lg p-3 bg-muted/30">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-sm break-all">{attr.key}</span>
                        <Badge variant="outline" className="text-xs">
                          {typeof formatValue(attr.value)}
                        </Badge>
                      </div>
                      <pre className="mt-2 text-xs text-muted-foreground overflow-x-auto">
                        {formatValue(attr.value)}
                      </pre>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No resource attributes
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
}
