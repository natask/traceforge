'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Filter, Clock, Activity, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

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

interface TraceListProps {
  onSelectTrace: (traceId: string) => void;
  selectedTraceId?: string;
}

export function TraceList({ onSelectTrace, selectedTraceId }: TraceListProps) {
  const [traces, setTraces] = useState<Trace[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [availableServices, setAvailableServices] = useState<string[]>([]);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadTraces();
    loadStats();
  }, [searchText, sourceFilter, serviceFilter]);

  const loadTraces = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchText) params.set('q', searchText);
      if (sourceFilter !== 'all') params.set('source', sourceFilter);
      if (serviceFilter !== 'all') params.set('serviceName', serviceFilter);

      const response = await fetch(`/api/traces/search?${params}`);
      const data = await response.json();
      setTraces(data.traces || []);
    } catch (error) {
      console.error('Error loading traces:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch('/api/traces/stats');
      const data = await response.json();
      setStats(data);
      setAvailableServices(data.availableServices || []);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const getSourceBadgeVariant = (source?: string) => {
    if (source === 'claude-code') return 'default';
    if (source === 'gemini-cli') return 'secondary';
    return 'outline';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Stats bar */}
      {stats && (
        <Card className="mb-4 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-xs text-muted-foreground">Total Traces</div>
              </div>
              {stats.sources && Object.keys(stats.sources).length > 0 && (
                <div className="flex items-center gap-3">
                  {Object.entries(stats.sources).map(([source, count]) => (
                    <div key={source}>
                      <Badge variant={getSourceBadgeVariant(source)}>
                        {source}: {count as number}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Search and filters */}
      <Card className="mb-4 p-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search traces by name, service, or attributes..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="claude-code">Claude Code</SelectItem>
                <SelectItem value="gemini-cli">Gemini CLI</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>

            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {availableServices.map((service) => (
                  <SelectItem key={service} value={service}>
                    {service}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(sourceFilter !== 'all' || serviceFilter !== 'all' || searchText) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSourceFilter('all');
                  setServiceFilter('all');
                  setSearchText('');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Trace list */}
      <Card className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Activity className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : traces.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Search className="h-12 w-12 mb-4" />
              <p>No traces found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search query</p>
            </div>
          ) : (
            <div className="divide-y">
              {traces.map((trace) => (
                <button
                  key={trace.traceId}
                  onClick={() => onSelectTrace(trace.traceId)}
                  className={`w-full text-left p-4 hover:bg-muted/50 transition-colors ${
                    selectedTraceId === trace.traceId ? 'bg-muted' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{trace.serviceName || 'Unknown Service'}</span>
                      {trace.metadata?.source && (
                        <Badge variant={getSourceBadgeVariant(trace.metadata.source)}>
                          {trace.metadata.source}
                        </Badge>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {trace.duration.toFixed(2)}ms
                    </div>
                    <div className="flex items-center gap-1">
                      <Activity className="h-3 w-3" />
                      {trace.metadata?.totalSpans || trace.spans.length} spans
                    </div>
                    <div className="text-xs">
                      {formatDistanceToNow(new Date(trace.startTime), { addSuffix: true })}
                    </div>
                  </div>

                  <div className="mt-1 text-xs text-muted-foreground font-mono truncate">
                    {trace.traceId}
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
}
