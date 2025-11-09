#!/usr/bin/env tsx

/**
 * Standalone gRPC server for receiving OTLP traces
 * Runs on port 4317 and forwards traces to the HTTP API
 */

import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';

const PROTO_PATH = path.join(process.cwd(), 'proto', 'trace_service.proto');
const GRPC_PORT = process.env.GRPC_PORT || 4317;
const API_ENDPOINT = process.env.API_ENDPOINT || 'http://localhost:3000/api/v1/traces';

// Load proto file
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
  includeDirs: [path.join(process.cwd(), 'proto')],
});

const proto: any = grpc.loadPackageDefinition(packageDefinition);

// Implement the Export RPC
async function Export(call: any, callback: any) {
  try {
    const request = call.request;

    console.log('Received gRPC trace request');
    console.log(`Resource spans: ${request.resourceSpans?.length || 0}`);

    // Convert gRPC request to JSON format for our HTTP API
    const jsonPayload = {
      resourceSpans: request.resourceSpans || [],
    };

    // Forward to HTTP API
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'traceforge-grpc-proxy',
      },
      body: JSON.stringify(jsonPayload),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('HTTP API error:', result);
      callback({
        code: grpc.status.INTERNAL,
        details: result.error || 'Failed to store trace',
      });
      return;
    }

    console.log(`Successfully stored trace: ${result.traceId}`);

    // Return success response
    callback(null, {
      partialSuccess: null,
    });
  } catch (error) {
    console.error('Error processing gRPC request:', error);
    callback({
      code: grpc.status.INTERNAL,
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

function main() {
  const server = new grpc.Server();

  // Add the TraceService
  server.addService(
    proto.opentelemetry.proto.collector.trace.v1.TraceService.service,
    {
      Export,
    }
  );

  // Bind to port
  server.bindAsync(
    `0.0.0.0:${GRPC_PORT}`,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('Failed to start gRPC server:', error);
        process.exit(1);
      }

      console.log('');
      console.log('╔═══════════════════════════════════════════════════════════╗');
      console.log('║                                                           ║');
      console.log('║   🚀  TraceForge gRPC Server Started                     ║');
      console.log('║                                                           ║');
      console.log(`║   Port: ${GRPC_PORT}                                            ║`);
      console.log(`║   Protocol: OTLP/gRPC                                     ║`);
      console.log(`║   Forwarding to: ${API_ENDPOINT.padEnd(36)} ║`);
      console.log('║                                                           ║');
      console.log('╚═══════════════════════════════════════════════════════════╝');
      console.log('');
      console.log('Ready to receive traces from Claude Code and Gemini CLI');
      console.log('');
    }
  );
}

main();
