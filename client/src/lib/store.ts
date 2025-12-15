import { create } from 'zustand';

export type FileType = 'file' | 'folder';

export interface FileNode {
  id: string;
  name: string;
  type: FileType;
  path?: string;
  content?: string;
  language?: string;
  children?: FileNode[];
  isOpen?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface ArchitectReview {
  id: string;
  score: number;
  status: 'pending' | 'reviewing' | 'completed';
  feedback?: Record<string, { score: number; feedback: string }>;
  issues: {
    severity: 'critical' | 'warning' | 'info';
    message: string;
    file?: string;
    line?: number;
  }[];
  suggestions: string[];
  criticalIssues?: string[];
}

interface ProjectStore {
  projectId: string | null;
  sessionId: string | null;
  files: FileNode[];
  activeFileId: string | null;
  messages: Message[];
  isGenerating: boolean;
  isConnected: boolean;
  architectReview: ArchitectReview | null;
  
  projectName: string;
  setProjectId: (projectId: string | null) => void;
  setSessionId: (sessionId: string | null) => void;
  setProjectName: (name: string) => void;
  setFiles: (files: FileNode[]) => void;
  selectFile: (fileId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  toggleFolder: (folderId: string) => void;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: string) => void;
  appendToLastMessage: (content: string) => void;
  setGenerating: (isGenerating: boolean) => void;
  setConnected: (isConnected: boolean) => void;
  clearMessages: () => void;
  startArchitectReview: () => void;
  completeArchitectReview: (review: ArchitectReview) => void;
}

const INITIAL_FILES: FileNode[] = [
  {
    id: 'root',
    name: 'ai-code-assistant',
    type: 'folder',
    path: '',
    isOpen: true,
    children: []
  }
];

export const useProjectStore = create<ProjectStore>((set) => ({
  projectId: null,
  sessionId: null,
  projectName: 'New Project',
  files: INITIAL_FILES,
  activeFileId: null,
  messages: [
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your AI Code Assistant. Describe what you want to build, and I'll generate the code for you.",
      timestamp: Date.now()
    }
  ],
  isGenerating: false,
  isConnected: false,
  architectReview: null,

  setProjectId: (projectId) => set({ projectId }),
  setSessionId: (sessionId) => set({ sessionId }),
  setProjectName: (projectName) => set((state) => {
    const updateRootName = (nodes: FileNode[]): FileNode[] => {
      return nodes.map((node) => {
        if (node.id === 'root') {
          return { ...node, name: projectName };
        }
        return node;
      });
    };
    return { projectName, files: updateRootName(state.files) };
  }),
  setFiles: (files) => set({ files }),
  
  selectFile: (activeFileId) => set({ activeFileId }),
  
  updateFileContent: (fileId, content) => set((state) => {
    const updateNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.map((node) => {
        if (node.id === fileId) {
          return { ...node, content };
        }
        if (node.children) {
          return { ...node, children: updateNode(node.children) };
        }
        return node;
      });
    };
    return { files: updateNode(state.files) };
  }),

  toggleFolder: (folderId) => set((state) => {
    const toggleNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.map((node) => {
        if (node.id === folderId) {
          return { ...node, isOpen: !node.isOpen };
        }
        if (node.children) {
          return { ...node, children: toggleNode(node.children) };
        }
        return node;
      });
    };
    return { files: toggleNode(state.files) };
  }),

  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),

  updateLastMessage: (content) => set((state) => {
    const messages = [...state.messages];
    const lastMessage = messages[messages.length - 1];
    if (lastMessage) {
      messages[messages.length - 1] = { ...lastMessage, content, isStreaming: false };
    }
    return { messages };
  }),

  appendToLastMessage: (content) => set((state) => {
    const messages = [...state.messages];
    const lastMessage = messages[messages.length - 1];
    if (lastMessage) {
      messages[messages.length - 1] = { 
        ...lastMessage, 
        content: lastMessage.content + content 
      };
    }
    return { messages };
  }),

  setGenerating: (isGenerating) => set({ isGenerating }),
  setConnected: (isConnected) => set({ isConnected }),
  clearMessages: () => set({
    messages: [
      {
        id: '1',
        role: 'assistant',
        content: "Hello! I'm your AI Code Assistant. Describe what you want to build, and I'll generate the code for you.",
        timestamp: Date.now()
      }
    ]
  }),

  startArchitectReview: () => set({
    architectReview: {
      id: Date.now().toString(),
      score: 0,
      status: 'reviewing',
      issues: [],
      suggestions: []
    }
  }),
  
  completeArchitectReview: (review) => set({ architectReview: review })
}));
