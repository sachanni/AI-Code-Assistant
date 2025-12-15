import { Editor } from '@monaco-editor/react';
import { useProjectStore, FileNode } from '@/lib/store';
import { useEffect, useState } from 'react';

// Helper to find file by ID recursively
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
  return 'plaintext';
};

export function MonacoEditor() {
  const { files, activeFileId, updateFileContent } = useProjectStore();
  const activeFile = activeFileId ? findFileById(files, activeFileId) : null;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!activeFile) {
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
    <div className="h-full w-full bg-[#1e1e1e]">
      {mounted && (
        <Editor
          height="100%"
          defaultLanguage="typescript"
          language={getLanguageFromFilename(activeFile.name)}
          value={activeFile.content}
          theme="vs-dark"
          onChange={(value) => updateFileContent(activeFile.id, value || '')}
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
          }}
        />
      )}
    </div>
  );
}
