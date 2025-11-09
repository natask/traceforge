'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronRight, Clock, Server, AlertCircle, CheckCircle } from 'lucide-react';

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

interface Trace {
  traceId: string;
  spans: Span[];
  serviceName?: string;
  startTime: string;
  endTime: string;
  duration: number;
  metadata?: {
    source?: 'claude-code' | 'gemini-cli' | 'unknown';
    totalSpans: number;
  };
}

interface TraceWaterfallProps {
  trace: Trace;
}

interface SpanNode extends Span {
  depth: number;
  children: SpanNode[];
  startOffset: number;
  duration: number;
}

function buildSpanTree(spans: Span[]): SpanNode[] {
  const spanMap = new Map<string, SpanNode>();
  const rootSpans: SpanNode[] = [];

  // First pass: create all nodes
  for (const span of spans) {
    const duration = Number((BigInt(span.endTimeUnixNano) - BigInt(span.startTimeUnixNano)) / BigInt(1000000));
    spanMap.set(span.spanId, {
      ...span,
      depth: 0,
      children: [],
      startOffset: 0,
      duration,
    });
  }

  // Second pass: build tree structure
  for (const span of spans) {
    const node = spanMap.get(span.spanId)!;
    if (span.parentSpanId && spanMap.has(span.parentSpanId)) {
      const parent = spanMap.get(span.parentSpanId)!;
      parent.children.push(node);
    } else {
      rootSpans.push(node);
    }
  }

  // Calculate depths and offsets
  const traceStartTime = spans.length > 0 ? BigInt(spans[0].startTimeUnixNano) : BigInt(0);

  function calculateDepths(node: SpanNode, depth: number) {
    node.depth = depth;
    node.startOffset = Number((BigInt(node.startTimeUnixNano) - traceStartTime) / BigInt(1000000));

    for (const child of node.children) {
      calculateDepths(child, depth + 1);
    }
  }

  for (const root of rootSpans) {
    calculateDepths(root, 0);
  }

  // Flatten tree for rendering
  const flattenTree = (node: SpanNode): SpanNode[] => {
    return [node, ...node.children.flatMap(flattenTree)];
  };

  return rootSpans.flatMap(flattenTree);
}

function SpanRow({ span, totalDuration, isExpanded, onToggle }: {
  span: SpanNode;
  totalDuration: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const startPercent = (span.startOffset / totalDuration) * 100;
  const widthPercent = (span.duration / totalDuration) * 100;
  const hasChildren = span.children.length > 0;

  const getSpanColor = () => {
    if (span.status?.code === 2) return 'bg-red-500';
    if (span.duration > 1000) return 'bg-orange-500';
    if (span.duration > 500) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const getServiceName = () => {
    const attr = span.resource?.attributes?.find((a) => a.key === 'service.name');
    return attr?.value?.stringValue || 'unknown';
  };

  return (
    <div className="group hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-2 py-2 px-3 border-b text-sm">
        {/* Left side: Span info */}
        <div className="flex items-center gap-2 w-96 flex-shrink-0">
          <div style={{ paddingLeft: `${span.depth * 20}px` }} className="flex items-center gap-1">
            {hasChildren ? (
              <button onClick={onToggle} className="hover:bg-accent rounded p-0.5">
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            ) : (
              <div className="w-6" />
            )}
          </div>
          <div className="flex-1 truncate">
            <div className="font-medium truncate">{span.name}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <Server className="h-3 w-3" />
              {getServiceName()}
            </div>
          </div>
        </div>

        {/* Middle: Timeline */}
        <div className="flex-1 relative h-8 min-w-0">
          <div className="absolute inset-0 bg-muted/30 rounded" />
          <div
            className={cn(
              'absolute h-full rounded transition-all',
              getSpanColor(),
              'hover:opacity-80 cursor-pointer'
            )}
            style={{
              left: `${startPercent}%`,
              width: `${Math.max(widthPercent, 0.5)}%`,
            }}
            title={`${span.name}: ${span.duration.toFixed(2)}ms`}
          />
        </div>

        {/* Right side: Duration and status */}
        <div className="flex items-center gap-2 w-32 flex-shrink-0 justify-end">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="font-mono text-xs">{span.duration.toFixed(2)}ms</span>
          {span.status?.code === 2 && (
            <AlertCircle className="h-4 w-4 text-red-500" />
          )}
          {span.status?.code === 1 && (
            <CheckCircle className="h-4 w-4 text-green-500" />
          )}
        </div>
      </div>
    </div>
  );
}

export function TraceWaterfall({ trace }: TraceWaterfallProps) {
  const [expandedSpans, setExpandedSpans] = useState<Set<string>>(new Set());

  const spanTree = buildSpanTree(trace.spans);

  const toggleSpan = (spanId: string) => {
    setExpandedSpans((prev) => {
      const next = new Set(prev);
      if (next.has(spanId)) {
        next.delete(spanId);
      } else {
        next.add(spanId);
      }
      return next;
    });
  };

  // Filter spans based on expansion state
  const visibleSpans = spanTree.filter((span) => {
    if (span.depth === 0) return true;

    // Check if all parents are expanded
    let currentSpan: SpanNode | undefined = span;
    while (currentSpan && currentSpan.parentSpanId) {
      const parent = spanTree.find((s) => s.spanId === currentSpan!.parentSpanId);
      if (!parent || !expandedSpans.has(parent.spanId)) {
        return false;
      }
      currentSpan = parent;
    }
    return true;
  });

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b bg-muted/30">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">Trace Timeline</h3>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
              <span>Duration: {trace.duration.toFixed(2)}ms</span>
              <span>Spans: {trace.spans.length}</span>
              {trace.serviceName && <span>Service: {trace.serviceName}</span>}
            </div>
          </div>
          {trace.metadata?.source && (
            <Badge variant={trace.metadata.source === 'claude-code' ? 'default' : 'secondary'}>
              {trace.metadata.source}
            </Badge>
          )}
        </div>
      </div>

      <ScrollArea className="h-[600px]">
        <div className="divide-y">
          {visibleSpans.map((span) => (
            <SpanRow
              key={span.spanId}
              span={span}
              totalDuration={trace.duration}
              isExpanded={expandedSpans.has(span.spanId)}
              onToggle={() => toggleSpan(span.spanId)}
            />
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}
