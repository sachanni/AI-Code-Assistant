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

export interface TerminalLine {
  id: string;
  type: 'stdout' | 'stderr' | 'system' | 'input';
  content: string;
  timestamp: number;
}

export type FileCreationStatus = 'pending' | 'streaming' | 'created' | 'error';

export interface FileCreationProgress {
  fileId: string;
  path: string;
  status: FileCreationStatus;
  error?: string;
}

export type AIStatus = 'idle' | 'thinking' | 'generating' | 'creating_files' | 'reviewing' | 'complete' | 'error';

interface ProjectStore {
  projectId: string | null;
  sessionId: string | null;
  files: FileNode[];
  activeFileId: string | null;
  openTabs: string[];
  dirtyFiles: Set<string>;
  messages: Message[];
  isGenerating: boolean;
  isConnected: boolean;
  architectReview: ArchitectReview | null;
  
  terminalOpen: boolean;
  terminalLines: TerminalLine[];
  isExecuting: boolean;
  currentJobId: string | null;
  
  projectName: string;
  
  aiStatus: AIStatus;
  fileCreationProgress: Map<string, FileCreationProgress>;
  streamingFiles: Set<string>;
  pendingAutoOpen: string | null;
  setProjectId: (projectId: string | null) => void;
  setSessionId: (sessionId: string | null) => void;
  setProjectName: (name: string) => void;
  setFiles: (files: FileNode[]) => void;
  addFileToTree: (file: { id: string; path: string; content: string; language?: string }) => void;
  selectFile: (fileId: string) => void;
  openFile: (fileId: string) => void;
  closeTab: (fileId: string, force?: boolean) => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
  setOpenTabs: (tabs: string[]) => void;
  removeFileFromTree: (fileId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  toggleFolder: (folderId: string) => void;
  markFileDirty: (fileId: string) => void;
  markFileClean: (fileId: string) => void;
  isFileDirty: (fileId: string) => boolean;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: string) => void;
  appendToLastMessage: (content: string) => void;
  setGenerating: (isGenerating: boolean) => void;
  setConnected: (isConnected: boolean) => void;
  clearMessages: () => void;
  startArchitectReview: () => void;
  completeArchitectReview: (review: ArchitectReview) => void;
  
  setTerminalOpen: (open: boolean) => void;
  addTerminalLine: (line: Omit<TerminalLine, 'id' | 'timestamp'>) => void;
  clearTerminal: () => void;
  setExecuting: (isExecuting: boolean) => void;
  setCurrentJobId: (jobId: string | null) => void;
  resetProjectState: () => void;
  
  setAIStatus: (status: AIStatus) => void;
  setFileCreationProgress: (fileId: string, progress: FileCreationProgress) => void;
  clearFileCreationProgress: () => void;
  addStreamingFile: (fileId: string) => void;
  removeStreamingFile: (fileId: string) => void;
  isFileStreaming: (fileId: string) => boolean;
  setPendingAutoOpen: (fileId: string | null) => void;
  processAutoOpen: () => void;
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

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projectId: null,
  sessionId: null,
  projectName: 'New Project',
  files: INITIAL_FILES,
  activeFileId: null,
  openTabs: [],
  dirtyFiles: new Set<string>(),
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
  
  terminalOpen: false,
  terminalLines: [],
  isExecuting: false,
  currentJobId: null,
  
  aiStatus: 'idle' as AIStatus,
  fileCreationProgress: new Map<string, FileCreationProgress>(),
  streamingFiles: new Set<string>(),
  pendingAutoOpen: null,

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
  
  addFileToTree: (file) => set((state) => {
    const parts = file.path.split('/').filter(Boolean);
    const fileName = parts.pop() || file.path;
    
    const addToNode = (nodes: FileNode[], pathParts: string[]): FileNode[] => {
      if (pathParts.length === 0) {
        const existingIndex = nodes.findIndex(n => n.id === file.id || n.path === file.path);
        const newNode: FileNode = {
          id: file.id,
          name: fileName,
          type: 'file',
          path: file.path,
          content: file.content,
          language: file.language,
        };
        if (existingIndex >= 0) {
          const updatedNodes = [...nodes];
          updatedNodes[existingIndex] = newNode;
          return updatedNodes;
        }
        return [...nodes, newNode];
      }
      
      const [currentDir, ...rest] = pathParts;
      let found = false;
      
      const updatedNodes = nodes.map(node => {
        if (node.type === 'folder' && node.name === currentDir) {
          found = true;
          return {
            ...node,
            isOpen: true,
            children: addToNode(node.children || [], rest),
          };
        }
        return node;
      });
      
      if (!found) {
        const newFolder: FileNode = {
          id: `folder-${currentDir}-${Date.now()}`,
          name: currentDir,
          type: 'folder',
          isOpen: true,
          children: addToNode([], rest),
        };
        return [...updatedNodes, newFolder];
      }
      
      return updatedNodes;
    };
    
    const newFiles = state.files.map(node => {
      if (node.id === 'root') {
        return {
          ...node,
          children: addToNode(node.children || [], parts),
        };
      }
      return node;
    });
    
    return { files: newFiles };
  }),
  
  selectFile: (activeFileId) => set({ activeFileId }),
  
  openFile: (fileId) => set((state) => {
    if (state.openTabs.includes(fileId)) {
      return { activeFileId: fileId };
    }
    return { 
      openTabs: [...state.openTabs, fileId],
      activeFileId: fileId 
    };
  }),
  
  closeTab: (fileId, force = false) => {
    const state = get();
    if (!force && state.dirtyFiles.has(fileId)) {
      return;
    }
    
    const newTabs = state.openTabs.filter(id => id !== fileId);
    let newActiveFileId = state.activeFileId;
    
    if (state.activeFileId === fileId) {
      const closedIndex = state.openTabs.indexOf(fileId);
      if (newTabs.length > 0) {
        newActiveFileId = closedIndex > 0 ? newTabs[closedIndex - 1] : newTabs[0];
      } else {
        newActiveFileId = null;
      }
    }
    
    const newDirtyFiles = new Set(state.dirtyFiles);
    newDirtyFiles.delete(fileId);
    
    set({ openTabs: newTabs, activeFileId: newActiveFileId, dirtyFiles: newDirtyFiles });
  },
  
  reorderTabs: (fromIndex, toIndex) => set((state) => {
    const newTabs = [...state.openTabs];
    const [removed] = newTabs.splice(fromIndex, 1);
    newTabs.splice(toIndex, 0, removed);
    return { openTabs: newTabs };
  }),
  
  setOpenTabs: (openTabs) => set({ openTabs }),
  
  removeFileFromTree: (fileId) => set((state) => {
    const removeNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.filter(node => {
        if (node.id === fileId) return false;
        if (node.children) {
          node.children = removeNode(node.children);
        }
        return true;
      });
    };
    
    const newTabs = state.openTabs.filter(id => id !== fileId);
    let newActiveFileId = state.activeFileId;
    
    if (state.activeFileId === fileId) {
      const closedIndex = state.openTabs.indexOf(fileId);
      if (newTabs.length > 0) {
        newActiveFileId = closedIndex > 0 ? newTabs[closedIndex - 1] : newTabs[0];
      } else {
        newActiveFileId = null;
      }
    }
    
    return { 
      files: removeNode(state.files),
      openTabs: newTabs,
      activeFileId: newActiveFileId
    };
  }),
  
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

  markFileDirty: (fileId) => set((state) => {
    const newDirtyFiles = new Set(state.dirtyFiles);
    newDirtyFiles.add(fileId);
    return { dirtyFiles: newDirtyFiles };
  }),

  markFileClean: (fileId) => set((state) => {
    const newDirtyFiles = new Set(state.dirtyFiles);
    newDirtyFiles.delete(fileId);
    return { dirtyFiles: newDirtyFiles };
  }),

  isFileDirty: (fileId) => get().dirtyFiles.has(fileId),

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
  
  completeArchitectReview: (review) => set({ architectReview: review }),

  setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
  
  addTerminalLine: (line) => set((state) => ({
    terminalLines: [
      ...state.terminalLines,
      {
        ...line,
        id: `line-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
      }
    ]
  })),
  
  clearTerminal: () => set({ terminalLines: [] }),
  
  setExecuting: (isExecuting) => set({ isExecuting }),
  
  setCurrentJobId: (currentJobId) => set({ currentJobId }),

  resetProjectState: () => set({
    files: [
      {
        id: 'root',
        name: 'project',
        type: 'folder',
        path: '',
        isOpen: true,
        children: []
      }
    ],
    activeFileId: null,
    openTabs: [],
    dirtyFiles: new Set<string>(),
    messages: [],
    architectReview: null,
    terminalLines: [],
    terminalOpen: false,
    isExecuting: false,
    currentJobId: null,
    aiStatus: 'idle' as AIStatus,
    fileCreationProgress: new Map<string, FileCreationProgress>(),
    streamingFiles: new Set<string>(),
    pendingAutoOpen: null
  }),

  setAIStatus: (aiStatus) => set({ aiStatus }),

  setFileCreationProgress: (fileId, progress) => set((state) => {
    const newProgress = new Map(state.fileCreationProgress);
    newProgress.set(fileId, progress);
    return { fileCreationProgress: newProgress };
  }),

  clearFileCreationProgress: () => set({ 
    fileCreationProgress: new Map<string, FileCreationProgress>() 
  }),

  addStreamingFile: (fileId) => set((state) => {
    const newStreamingFiles = new Set(state.streamingFiles);
    newStreamingFiles.add(fileId);
    return { streamingFiles: newStreamingFiles };
  }),

  removeStreamingFile: (fileId) => set((state) => {
    const newStreamingFiles = new Set(state.streamingFiles);
    newStreamingFiles.delete(fileId);
    return { streamingFiles: newStreamingFiles };
  }),

  isFileStreaming: (fileId) => get().streamingFiles.has(fileId),

  setPendingAutoOpen: (pendingAutoOpen) => set({ pendingAutoOpen }),

  processAutoOpen: () => {
    const state = get();
    if (state.pendingAutoOpen && !state.streamingFiles.has(state.pendingAutoOpen)) {
      const fileId = state.pendingAutoOpen;
      set({ pendingAutoOpen: null });
      get().openFile(fileId);
    }
  },
}));
