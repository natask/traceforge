import { readJSON, updateJSON } from './json-db';
import type { Trace, TraceData, TraceMessage } from '../types';

const TRACES_FILE = 'traces.json';

export function getTraces(): Trace[] {
  const data = readJSON<TraceData>(TRACES_FILE, { traces: [] });
  return data.traces;
}

export function getTraceById(id: string): Trace | undefined {
  const traces = getTraces();
  return traces.find(t => t.id === id);
}

export function getTracesByIds(ids: string[]): Trace[] {
  const traces = getTraces();
  return traces.filter(t => ids.includes(t.id));
}

export function getPublicTraces(): Trace[] {
  const traces = getTraces();
  return traces.filter(t => t.isPublic);
}

export function getTracesByOwner(ownerId: string): Trace[] {
  const traces = getTraces();
  return traces.filter(t => t.createdBy === ownerId);
}

export function createTrace(
  title: string,
  description: string,
  messages: TraceMessage[],
  tags: string[],
  createdBy: string,
  isPublic: boolean = false,
  price?: number
): Trace {
  const newTrace: Trace = {
    id: crypto.randomUUID(),
    title,
    description,
    messages,
    tags,
    createdBy,
    isPublic,
    price,
    createdAt: new Date().toISOString(),
  };

  updateJSON<TraceData>(
    TRACES_FILE,
    (data) => ({
      traces: [...data.traces, newTrace],
    }),
    { traces: [] }
  );

  return newTrace;
}

export function updateTrace(id: string, updates: Partial<Trace>): Trace {
  const updated = updateJSON<TraceData>(
    TRACES_FILE,
    (data) => ({
      traces: data.traces.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }),
    { traces: [] }
  );

  const trace = updated.traces.find(t => t.id === id);
  if (!trace) throw new Error('Trace not found');
  return trace;
}

export function deleteTrace(id: string): void {
  updateJSON<TraceData>(
    TRACES_FILE,
    (data) => ({
      traces: data.traces.filter((t) => t.id !== id),
    }),
    { traces: [] }
  );
}
