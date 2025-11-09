import { NextRequest, NextResponse } from 'next/server';

// OTLP HTTP endpoint for receiving metrics
export async function POST(request: NextRequest) {
  try {
    // For now, just accept metrics and return success
    // In the future, you could store these metrics as well
    console.log('Received OTLP metrics');

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Error processing metrics:', error);
    return NextResponse.json(
      { error: 'Failed to process metrics' },
      { status: 500 }
    );
  }
}

// OPTIONS for CORS
export async function OPTIONS(request: NextRequest) {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
