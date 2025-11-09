import { NextRequest, NextResponse } from 'next/server';
import { getTraceStats, getServiceNames } from '@/lib/otel/storage';

export async function GET(request: NextRequest) {
  try {
    const stats = await getTraceStats();
    const services = await getServiceNames();

    return NextResponse.json({
      ...stats,
      availableServices: services,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
