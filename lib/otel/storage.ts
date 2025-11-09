import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export interface Span {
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

export interface Trace {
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

export interface TraceSearchResult {
  traces: Trace[];
  total: number;
}

const TRACES_DIR = path.join(process.cwd(), 'data', 'traces');
const INDEX_FILE = path.join(TRACES_DIR, 'index.json');

// Ensure traces directory exists
async function ensureTracesDir() {
  try {
    await fs.access(TRACES_DIR);
  } catch {
    await fs.mkdir(TRACES_DIR, { recursive: true });
  }
}

// Load or create index
async function loadIndex(): Promise<Array<{ traceId: string; timestamp: string; serviceName?: string; source?: string }>> {
  try {
    const data = await fs.readFile(INDEX_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save index
async function saveIndex(index: Array<{ traceId: string; timestamp: string; serviceName?: string; source?: string }>) {
  await fs.writeFile(INDEX_FILE, JSON.stringify(index, null, 2));
}

// Store a trace
export async function storeTrace(spans: Span[], source?: string, userId?: string): Promise<string> {
  await ensureTracesDir();

  if (spans.length === 0) {
    throw new Error('No spans to store');
  }

  const traceId = spans[0].traceId;
  const sortedSpans = [...spans].sort((a, b) =>
    BigInt(a.startTimeUnixNano) < BigInt(b.startTimeUnixNano) ? -1 : 1
  );

  const startTime = new Date(Number(BigInt(sortedSpans[0].startTimeUnixNano) / BigInt(1000000))).toISOString();
  const endTime = new Date(Number(BigInt(sortedSpans[sortedSpans.length - 1].endTimeUnixNano) / BigInt(1000000))).toISOString();
  const duration = Number(
    (BigInt(sortedSpans[sortedSpans.length - 1].endTimeUnixNano) - BigInt(sortedSpans[0].startTimeUnixNano)) / BigInt(1000000)
  );

  // Extract service name from resource attributes
  let serviceName = 'unknown';
  for (const span of spans) {
    if (span.resource?.attributes) {
      const serviceNameAttr = span.resource.attributes.find(
        (attr) => attr.key === 'service.name'
      );
      if (serviceNameAttr?.value?.stringValue) {
        serviceName = serviceNameAttr.value.stringValue;
        break;
      }
    }
  }

  const trace: Trace = {
    traceId,
    spans: sortedSpans,
    serviceName,
    startTime,
    endTime,
    duration,
    metadata: {
      source: (source as any) || 'unknown',
      totalSpans: spans.length,
      userId: userId || undefined,
    },
  };

  // Store trace file
  const traceFile = path.join(TRACES_DIR, `${traceId}.json`);
  await fs.writeFile(traceFile, JSON.stringify(trace, null, 2));

  // Update index
  const index = await loadIndex();
  const existingIndex = index.findIndex((entry) => entry.traceId === traceId);

  if (existingIndex >= 0) {
    index[existingIndex] = { traceId, timestamp: startTime, serviceName, source };
  } else {
    index.unshift({ traceId, timestamp: startTime, serviceName, source });
  }

  // Keep only last 1000 traces in index
  if (index.length > 1000) {
    const removed = index.splice(1000);
    // Delete old trace files
    for (const entry of removed) {
      try {
        await fs.unlink(path.join(TRACES_DIR, `${entry.traceId}.json`));
      } catch {
        // Ignore errors
      }
    }
  }

  await saveIndex(index);
  return traceId;
}

// Get a specific trace
export async function getTrace(traceId: string): Promise<Trace | null> {
  try {
    const traceFile = path.join(TRACES_DIR, `${traceId}.json`);
    const data = await fs.readFile(traceFile, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

// Search traces with filters
export async function searchTraces(options: {
  serviceName?: string;
  source?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
  searchText?: string;
}): Promise<TraceSearchResult> {
  await ensureTracesDir();

  const index = await loadIndex();
  let filteredIndex = [...index];

  // Apply filters
  if (options.serviceName) {
    filteredIndex = filteredIndex.filter((entry) => entry.serviceName === options.serviceName);
  }

  if (options.source) {
    filteredIndex = filteredIndex.filter((entry) => entry.source === options.source);
  }

  if (options.startDate) {
    filteredIndex = filteredIndex.filter((entry) => entry.timestamp >= options.startDate!);
  }

  if (options.endDate) {
    filteredIndex = filteredIndex.filter((entry) => entry.timestamp <= options.endDate!);
  }

  const total = filteredIndex.length;
  const offset = options.offset || 0;
  const limit = options.limit || 50;

  const paginatedIndex = filteredIndex.slice(offset, offset + limit);

  // Load traces
  const traces = await Promise.all(
    paginatedIndex.map(async (entry) => {
      const trace = await getTrace(entry.traceId);
      return trace;
    })
  );

  const validTraces = traces.filter((t): t is Trace => t !== null);

  // Apply text search if provided
  let searchedTraces = validTraces;
  if (options.searchText) {
    const searchLower = options.searchText.toLowerCase();
    searchedTraces = validTraces.filter((trace) => {
      // Search in service name
      if (trace.serviceName?.toLowerCase().includes(searchLower)) return true;

      // Search in span names
      if (trace.spans.some((span) => span.name.toLowerCase().includes(searchLower))) return true;

      // Search in attributes
      return trace.spans.some((span) =>
        span.attributes?.some((attr) =>
          attr.key.toLowerCase().includes(searchLower) ||
          JSON.stringify(attr.value).toLowerCase().includes(searchLower)
        )
      );
    });
  }

  return {
    traces: searchedTraces,
    total,
  };
}

// Get all service names
export async function getServiceNames(): Promise<string[]> {
  const index = await loadIndex();
  const services = new Set(index.map((entry) => entry.serviceName).filter(Boolean) as string[]);
  return Array.from(services).sort();
}

// Get statistics
export async function getTraceStats() {
  const index = await loadIndex();
  const sources = new Map<string, number>();
  const services = new Map<string, number>();

  for (const entry of index) {
    if (entry.source) {
      sources.set(entry.source, (sources.get(entry.source) || 0) + 1);
    }
    if (entry.serviceName) {
      services.set(entry.serviceName, (services.get(entry.serviceName) || 0) + 1);
    }
  }

  return {
    total: index.length,
    sources: Object.fromEntries(sources),
    services: Object.fromEntries(services),
  };
}
