import { Editor } from '@monaco-editor/react';
import { useProjectStore, FileNode } from '@/lib/store';
import { api } from '@/lib/api';
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { Loader2, Check, AlertCircle, Lock } from 'lucide-react';
import { EditorTabs } from './EditorTabs';

const findFileById = (nodes: FileNode[], id: string): FileNode | null => {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findFileById(node.children, id);
      if (found) return found;
    }
  }
  return null;
};

const getLanguageFromFilename = (filename: string) => {
  if (filename.endsWith('.tsx')) return 'typescript';
  if (filename.endsWith('.ts')) return 'typescript';
  if (filename.endsWith('.jsx')) return 'javascript';
  if (filename.endsWith('.js')) return 'javascript';
  if (filename.endsWith('.css')) return 'css';
  if (filename.endsWith('.json')) return 'json';
  if (filename.endsWith('.html')) return 'html';
  if (filename.endsWith('.md')) return 'markdown';
  if (filename.endsWith('.py')) return 'python';
  if (filename.endsWith('.sh')) return 'shell';
  if (filename.endsWith('.yml') || filename.endsWith('.yaml')) return 'yaml';
  if (filename.endsWith('.sql')) return 'sql';
  if (filename.endsWith('.graphql') || filename.endsWith('.gql')) return 'graphql';
  return 'plaintext';
};

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const saveQueue = new Map<string, { content: string; resolve: () => void; reject: (e: Error) => void }[]>();
const savingFiles = new Set<string>();

async function processSaveQueue(fileId: string) {
  if (savingFiles.has(fileId)) return;
  
  const queue = saveQueue.get(fileId);
  if (!queue || queue.length === 0) return;
  
  savingFiles.add(fileId);
  
  while (queue.length > 0) {
    const lastItem = queue[queue.length - 1];
    const content = lastItem.content;
    const allCallbacks = queue.splice(0, queue.length);
    
    try {
      await api.files.update(fileId, { content });
      useProjectStore.getState().markFileClean(fileId);
      allCallbacks.forEach(cb => cb.resolve());
    } catch (error) {
      console.error('Failed to save file:', error);
      allCallbacks.forEach(cb => cb.reject(error as Error));
    }
  }
  
  savingFiles.delete(fileId);
  saveQueue.delete(fileId);
}

function queueSave(fileId: string, content: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!saveQueue.has(fileId)) {
      saveQueue.set(fileId, []);
    }
    saveQueue.get(fileId)!.push({ content, resolve, reject });
    processSaveQueue(fileId);
  });
}

export function MonacoEditor() {
  const { files, activeFileId, updateFileContent, projectId, markFileDirty, markFileClean, aiStatus, fileCreationProgress } = useProjectStore();
  const activeFile = activeFileId ? findFileById(files, activeFileId) : null;
  const [mounted, setMounted] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  
  const isFileLocked = useMemo(() => {
    if (!activeFileId) return false;
    if (aiStatus !== 'idle' && aiStatus !== 'complete' && aiStatus !== 'error') {
      return true;
    }
    const progress = fileCreationProgress.get(activeFileId);
    return progress?.status === 'streaming' || progress?.status === 'pending';
  }, [activeFileId, aiStatus, fileCreationProgress]);
  
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedContentRef = useRef<string>('');
  const currentFileIdRef = useRef<string | null>(null);
  const isInitializedRef = useRef(false);
  const pendingFlushRef = useRef<{ id: string; content: string } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const executeSave = useCallback(async (fileId: string, content: string, isBackground = false) => {
    if (!isBackground) {
      setSaveStatus('saving');
    }
    
    try {
      await queueSave(fileId, content);
      
      if (fileId === currentFileIdRef.current) {
        lastSavedContentRef.current = content;
        setSaveStatus('saved');
        
        setTimeout(() => {
          setSaveStatus((current) => current === 'saved' ? 'idle' : current);
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to save file:', error);
      if (fileId === currentFileIdRef.current) {
        setSaveStatus('error');
        
        setTimeout(() => {
          setSaveStatus((current) => current === 'error' ? 'idle' : current);
        }, 5000);
      }
    }
  }, []);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
      
      if (pendingFlushRef.current) {
        const { id, content } = pendingFlushRef.current;
        pendingFlushRef.current = null;
        executeSave(id, content, true);
      }
    }
    
    currentFileIdRef.current = activeFileId;
    isInitializedRef.current = false;
    
    if (activeFileId && activeFile?.content !== undefined) {
      lastSavedContentRef.current = activeFile.content;
      isInitializedRef.current = true;
    }
    
    setSaveStatus('idle');
  }, [activeFileId, executeSave]);

  const handleChange = useCallback((value: string | undefined) => {
    if (!activeFile || value === undefined) return;
    
    updateFileContent(activeFile.id, value);
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    if (value !== lastSavedContentRef.current) {
      const fileId = activeFile.id;
      markFileDirty(fileId);
      pendingFlushRef.current = { id: fileId, content: value };
      
      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null;
        pendingFlushRef.current = null;
        executeSave(fileId, value);
      }, 1000);
    } else {
      markFileClean(activeFile.id);
      pendingFlushRef.current = null;
    }
  }, [activeFile, updateFileContent, executeSave, markFileDirty, markFileClean]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
        
        if (pendingFlushRef.current) {
          const { id, content } = pendingFlushRef.current;
          pendingFlushRef.current = null;
          queueSave(id, content).catch(console.error);
        }
      }
    };
  }, []);

  const isDirty = useMemo(() => {
    if (!activeFile || !isInitializedRef.current) return false;
    return activeFile.content !== lastSavedContentRef.current;
  }, [activeFile?.content]);

  const { openTabs } = useProjectStore();
  const dirtyFiles = useMemo(() => {
    const dirty = new Set<string>();
    if (isDirty && activeFileId) {
      dirty.add(activeFileId);
    }
    return dirty;
  }, [isDirty, activeFileId]);

  if (openTabs.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-zinc-950 text-zinc-500">
        <div className="flex flex-col items-center gap-2">
          <span className="text-4xl">⌘</span>
          <p>Select a file to edit</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[#1e1e1e] flex flex-col">
      <div className="flex items-center border-b border-zinc-800">
        <div className="flex-1 overflow-hidden">
          <EditorTabs dirtyFiles={dirtyFiles} />
        </div>
        <div className="flex items-center gap-2 px-3 h-9 bg-zinc-900 border-l border-zinc-800">
          {isFileLocked && (
            <div className="flex items-center gap-1.5 text-xs text-amber-500">
              <Lock className="w-3 h-3" />
              <span>AI generating...</span>
            </div>
          )}
          {!isFileLocked && saveStatus === 'saving' && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Saving...</span>
            </div>
          )}
          {!isFileLocked && saveStatus === 'saved' && (
            <div className="flex items-center gap-1.5 text-xs text-green-500">
              <Check className="w-3 h-3" />
              <span>Saved</span>
            </div>
          )}
          {!isFileLocked && saveStatus === 'error' && (
            <div className="flex items-center gap-1.5 text-xs text-red-500">
              <AlertCircle className="w-3 h-3" />
              <span>Save failed</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex-1">
        {mounted && activeFile && (
          <Editor
            height="100%"
            defaultLanguage="typescript"
            language={getLanguageFromFilename(activeFile.name)}
            value={activeFile.content}
            theme="vs-dark"
            onChange={handleChange}
            options={{
              minimap: { enabled: true },
              fontSize: 14,
              lineHeight: 24,
              fontFamily: "'JetBrains Mono', monospace",
              fontLigatures: true,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 16, bottom: 16 },
              smoothScrolling: true,
              cursorBlinking: "smooth",
              cursorSmoothCaretAnimation: "on",
              renderLineHighlight: "all",
              readOnly: isFileLocked,
            }}
          />
        )}
      </div>
    </div>
  );
}
