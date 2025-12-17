import { useProjectStore, FileNode } from '@/lib/store';
import { X, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRef, useEffect, useCallback, useMemo, KeyboardEvent } from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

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

const buildFileMap = (nodes: FileNode[], map: Map<string, FileNode> = new Map()): Map<string, FileNode> => {
  for (const node of nodes) {
    map.set(node.id, node);
    if (node.children) {
      buildFileMap(node.children, map);
    }
  }
  return map;
};

const getLanguageColor = (filename: string): string => {
  if (filename.endsWith('.tsx') || filename.endsWith('.ts')) return 'text-blue-400';
  if (filename.endsWith('.jsx') || filename.endsWith('.js')) return 'text-yellow-400';
  if (filename.endsWith('.py')) return 'text-green-400';
  if (filename.endsWith('.css')) return 'text-pink-400';
  if (filename.endsWith('.html')) return 'text-orange-400';
  if (filename.endsWith('.json')) return 'text-amber-400';
  if (filename.endsWith('.md')) return 'text-gray-400';
  return 'text-zinc-400';
};

interface EditorTabsProps {
  dirtyFiles?: Set<string>;
}

export function EditorTabs({ dirtyFiles = new Set() }: EditorTabsProps) {
  const { files, openTabs, activeFileId, openFile, closeTab, dirtyFiles: storeDirtyFiles } = useProjectStore();
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const fileMap = useMemo(() => buildFileMap(files), [files]);
  const effectiveDirtyFiles = dirtyFiles.size > 0 ? dirtyFiles : storeDirtyFiles;

  useEffect(() => {
    if (activeFileId) {
      const activeTabEl = tabRefs.current.get(activeFileId);
      if (activeTabEl) {
        activeTabEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
  }, [activeFileId]);

  const handleTabClick = useCallback((fileId: string) => {
    openFile(fileId);
  }, [openFile]);

  const tryCloseTab = useCallback((fileId: string) => {
    const isDirty = effectiveDirtyFiles.has(fileId);
    if (isDirty) {
      const file = fileMap.get(fileId);
      const fileName = file?.name || 'this file';
      if (window.confirm(`"${fileName}" has unsaved changes. Close anyway?`)) {
        closeTab(fileId, true);
      }
    } else {
      closeTab(fileId);
    }
  }, [closeTab, effectiveDirtyFiles, fileMap]);

  const handleCloseClick = useCallback((e: React.MouseEvent, fileId: string) => {
    e.stopPropagation();
    tryCloseTab(fileId);
  }, [tryCloseTab]);

  const handleMiddleClick = useCallback((e: React.MouseEvent, fileId: string) => {
    if (e.button === 1) {
      e.preventDefault();
      tryCloseTab(fileId);
    }
  }, [tryCloseTab]);

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>, fileId: string, index: number) => {
    const tabCount = openTabs.length;
    let targetIndex = -1;

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        targetIndex = (index + 1) % tabCount;
        break;
      case 'ArrowLeft':
        e.preventDefault();
        targetIndex = (index - 1 + tabCount) % tabCount;
        break;
      case 'Home':
        e.preventDefault();
        targetIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        targetIndex = tabCount - 1;
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        openFile(fileId);
        return;
      case 'Delete':
      case 'Backspace':
        e.preventDefault();
        tryCloseTab(fileId);
        return;
      default:
        return;
    }

    if (targetIndex >= 0 && targetIndex < tabCount) {
      const targetFileId = openTabs[targetIndex];
      const targetTab = tabRefs.current.get(targetFileId);
      if (targetTab) {
        targetTab.focus();
      }
    }
  }, [openTabs, openFile, tryCloseTab]);

  const handleCloseKeyDown = useCallback((e: KeyboardEvent<HTMLSpanElement>, fileId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      tryCloseTab(fileId);
    }
  }, [tryCloseTab]);

  if (openTabs.length === 0) {
    return null;
  }

  return (
    <div className="h-9 bg-zinc-900 flex items-center">
      <ScrollArea className="flex-1">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Open files"
          className="flex items-center h-9"
        >
          {openTabs.map((fileId, index) => {
            const file = fileMap.get(fileId);
            if (!file) return null;
            
            const isActive = fileId === activeFileId;
            const isDirty = effectiveDirtyFiles.has(fileId);
            const colorClass = getLanguageColor(file.name);

            return (
              <div
                key={fileId}
                ref={(el) => {
                  if (el) tabRefs.current.set(fileId, el);
                  else tabRefs.current.delete(fileId);
                }}
                role="tab"
                aria-selected={isActive}
                aria-label={`${file.name}${isDirty ? ' (unsaved)' : ''}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => handleTabClick(fileId)}
                onMouseDown={(e) => handleMiddleClick(e, fileId)}
                onKeyDown={(e) => handleKeyDown(e, fileId, index)}
                className={cn(
                  "group flex items-center gap-1.5 h-9 px-3 border-r border-zinc-800 text-sm transition-colors whitespace-nowrap cursor-pointer select-none outline-none",
                  "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
                  isActive 
                    ? "bg-[#1e1e1e] text-white border-b-2 border-b-primary" 
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300"
                )}
              >
                <FileCode className={cn("w-3.5 h-3.5 flex-shrink-0", colorClass)} aria-hidden="true" />
                <span className="max-w-[120px] truncate">{file.name}</span>
                {isDirty && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
                )}
                <span
                  role="button"
                  tabIndex={-1}
                  onClick={(e) => handleCloseClick(e, fileId)}
                  onKeyDown={(e) => handleCloseKeyDown(e, fileId)}
                  className={cn(
                    "w-4 h-4 flex items-center justify-center rounded-sm flex-shrink-0 ml-1",
                    "opacity-0 group-hover:opacity-100 hover:bg-zinc-700 transition-opacity",
                    isDirty && "opacity-100"
                  )}
                  aria-label={`Close ${file.name}`}
                >
                  {isDirty ? (
                    <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                  ) : (
                    <X className="w-3 h-3" aria-hidden="true" />
                  )}
                </span>
              </div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" className="h-1.5" />
      </ScrollArea>
    </div>
  );
}
