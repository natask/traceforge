import { NextRequest, NextResponse } from 'next/server';
import { getProjects } from '@/lib/storage/projects';

/**
 * GET /api/v1/models
 * OpenAI-compatible models endpoint
 * Returns list of available models (projects)
 */
export async function GET(req: NextRequest) {
  try {
    // Get all projects that have a system prompt configured
    const projects = getProjects().filter(p => p.systemPrompt);

    // Convert projects to OpenAI model format
    const models = projects.map((project) => ({
      id: project.name, // Use project name as model ID
      object: 'model',
      created: new Date(project.createdAt).getTime() / 1000, // Unix timestamp
      owned_by: 'traceforge',
      permission: [],
      root: project.name,
      parent: null,
    }));

    return NextResponse.json({
      object: 'list',
      data: models,
    });
  } catch (error) {
    console.error('Error listing models:', error);
    return NextResponse.json(
      { error: 'Failed to list models' },
      { status: 500 }
    );
  }
}
