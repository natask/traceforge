import { NextRequest, NextResponse } from 'next/server';
import { getTrace } from '@/lib/otel/storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ traceId: string }> }
) {
  try {
    const { traceId } = await params;
    const trace = await getTrace(traceId);

    if (!trace) {
      return NextResponse.json(
        { error: 'Trace not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(trace);
  } catch (error) {
    console.error('Error fetching trace:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trace', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
