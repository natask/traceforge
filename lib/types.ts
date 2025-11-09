// User types
export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  apiKey?: string;
  apiKeyPlaintext?: string;
  apiKeyCreatedAt?: string;
  createdAt: string;
}

export interface UserData {
  users: User[];
}

// Trace types
export interface TraceMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface Trace {
  id: string;
  title: string;
  description: string;
  messages: TraceMessage[];
  tags: string[];
  createdBy: string;
  createdAt: string;
  isPublic: boolean;
  price?: number;
}

export interface TraceData {
  traces: Trace[];
}

// Project types
export interface Project {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  traceIds: string[];
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  systemPrompt?: string;
  apiKey?: string;
  apiKeyPlaintext?: string;
}

export interface ProjectData {
  projects: Project[];
}
