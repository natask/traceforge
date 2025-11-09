import { NextRequest, NextResponse } from 'next/server';
import { searchTraces } from '@/lib/otel/storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const options = {
      serviceName: searchParams.get('serviceName') || undefined,
      source: searchParams.get('source') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      searchText: searchParams.get('q') || undefined,
      limit: parseInt(searchParams.get('limit') || '50'),
      offset: parseInt(searchParams.get('offset') || '0'),
    };

    const result = await searchTraces(options);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error searching traces:', error);
    return NextResponse.json(
      { error: 'Failed to search traces', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
