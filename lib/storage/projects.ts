import { readJSON, updateJSON } from './json-db';
import type { Project, ProjectData } from '../types';

const PROJECTS_FILE = 'projects.json';

export function getProjects(): Project[] {
  const data = readJSON<ProjectData>(PROJECTS_FILE, { projects: [] });
  return data.projects;
}

export function getProjectById(id: string): Project | undefined {
  const projects = getProjects();
  return projects.find(p => p.id === id);
}

export function getProjectsByOwner(ownerId: string): Project[] {
  const projects = getProjects();
  return projects.filter(p => p.ownerId === ownerId);
}

export function createProject(
  name: string,
  description: string,
  imageUrl: string,
  ownerId: string
): Project {
  const newProject: Project = {
    id: crypto.randomUUID(),
    name,
    description,
    imageUrl,
    traceIds: [],
    ownerId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  updateJSON<ProjectData>(
    PROJECTS_FILE,
    (data) => ({
      projects: [...data.projects, newProject],
    }),
    { projects: [] }
  );

  return newProject;
}

export function updateProject(id: string, updates: Partial<Project>): Project {
  const updated = updateJSON<ProjectData>(
    PROJECTS_FILE,
    (data) => ({
      projects: data.projects.map((p) =>
        p.id === id
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      ),
    }),
    { projects: [] }
  );

  const project = updated.projects.find(p => p.id === id);
  if (!project) throw new Error('Project not found');
  return project;
}

export function deleteProject(id: string): void {
  updateJSON<ProjectData>(
    PROJECTS_FILE,
    (data) => ({
      projects: data.projects.filter((p) => p.id !== id),
    }),
    { projects: [] }
  );
}

export function addTraceToProject(projectId: string, traceId: string): Project {
  return updateProject(projectId, {
    traceIds: [...(getProjectById(projectId)?.traceIds || []), traceId],
  });
}

export function removeTraceFromProject(projectId: string, traceId: string): Project {
  const project = getProjectById(projectId);
  if (!project) throw new Error('Project not found');

  return updateProject(projectId, {
    traceIds: project.traceIds.filter(id => id !== traceId),
  });
}
