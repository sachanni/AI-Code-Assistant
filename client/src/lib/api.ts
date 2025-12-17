import type { Project, File, ChatSession, ChatMessage } from '@shared/schema';
import type { ProjectTemplate } from '@shared/templates';

export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tags: string[];
  difficulty: string;
  estimatedTime: string;
  fileCount: number;
}

export interface ProjectFromTemplateResponse {
  project: Project;
  files: File[];
  session: ChatSession;
}

const API_BASE = '/api';

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  projects: {
    list: () => fetchApi<Project[]>('/projects'),
    get: (id: string) => fetchApi<Project>(`/project/${id}`),
    create: (data: Partial<Project>) => fetchApi<Project>('/project', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: Partial<Project>) => fetchApi<Project>(`/project/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchApi<void>(`/project/${id}`, { method: 'DELETE' }),
  },

  files: {
    list: (projectId: string) => fetchApi<File[]>(`/project/${projectId}/files`),
    get: (projectId: string, path: string) => fetchApi<File>(`/file/${projectId}/${path}`),
    create: (projectId: string, data: { path: string; content: string; language?: string }) =>
      fetchApi<File>(`/file/${projectId}`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<File>) => fetchApi<File>(`/file/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchApi<void>(`/file/${id}`, { method: 'DELETE' }),
  },

  chat: {
    getSessions: (projectId: string) => fetchApi<ChatSession[]>(`/chat/sessions/${projectId}`),
    createSession: (projectId: string) => fetchApi<ChatSession>('/chat/session', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    }),
    getHistory: (sessionId: string) => fetchApi<ChatMessage[]>(`/chat/history/${sessionId}`),
    deleteSession: (sessionId: string) => fetchApi<void>(`/chat/session/${sessionId}`, { method: 'DELETE' }),
  },

  templates: {
    list: () => fetchApi<TemplateInfo[]>('/templates'),
    createFromTemplate: (templateId: string, projectName?: string) => 
      fetchApi<ProjectFromTemplateResponse>('/project/from-template', {
        method: 'POST',
        body: JSON.stringify({ templateId, projectName }),
      }),
  },

  execution: {
    getRunConfig: (projectId: string) => fetchApi<{
      language: string;
      entryPoint: string | null;
      runCommand: string[];
      missingDependencies: string[];
      canRun: boolean;
      suggestion: string;
    }>(`/project/${projectId}/run-config`),
    analyze: (projectId: string) => fetchApi<{
      language: string;
      entryPoint: string | null;
      runCommand: string[];
      hasPackageJson: boolean;
      hasRequirementsTxt: boolean;
      hasPyprojectToml: boolean;
      dependencies: string[];
      missingDependencies: string[];
      suggestion: string;
    }>(`/project/${projectId}/analyze`, { method: 'POST' }),
  },
};

export type ChatStreamCallback = (data: {
  type: string;
  chunk?: string;
  chunkType?: string;
  review?: any;
  error?: string;
  name?: string;
  projectId?: string;
  file?: {
    id: string;
    path: string;
    content: string;
    language?: string;
  };
  count?: number;
  files?: { id: string; path: string }[];
  jobId?: string;
  stream?: 'stdout' | 'stderr';
  data?: string;
  exitCode?: number;
  signal?: string;
  duration?: number;
}) => void;

export class ChatWebSocket {
  private ws: WebSocket | null = null;
  private callbacks: Map<string, ChatStreamCallback> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      this.ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        resolve();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        reject(error);
      };

      this.ws.onclose = () => {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => this.connect(), 1000 * this.reconnectAttempts);
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const id = data.sessionId || data.jobId;
          const callback = this.callbacks.get(id);
          if (callback) {
            callback(data);
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };
    });
  }

  sendMessage(sessionId: string, prompt: string, callback: ChatStreamCallback) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    this.callbacks.set(sessionId, callback);

    this.ws.send(JSON.stringify({
      type: 'chat:message',
      sessionId,
      prompt,
    }));
  }

  cancelMessage(sessionId: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    this.ws.send(JSON.stringify({
      type: 'chat:cancel',
      sessionId,
    }));

    this.callbacks.delete(sessionId);
  }

  executeCode(
    jobId: string,
    language: 'javascript' | 'typescript' | 'python' | 'bash',
    code: string,
    callback: ChatStreamCallback,
    timeout?: number
  ) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    this.callbacks.set(jobId, callback);

    this.ws.send(JSON.stringify({
      type: 'execute:start',
      jobId,
      language,
      code,
      timeout,
    }));
  }

  stopExecution(jobId: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    this.ws.send(JSON.stringify({
      type: 'execute:stop',
      jobId,
    }));

    this.callbacks.delete(jobId);
  }

  smartExecute(
    jobId: string,
    projectId: string,
    callback: ChatStreamCallback,
    timeout?: number
  ) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    this.callbacks.set(jobId, callback);

    this.ws.send(JSON.stringify({
      type: 'execute:smart',
      jobId,
      projectId,
      timeout,
    }));
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.callbacks.clear();
  }
}

export const chatWs = new ChatWebSocket();
