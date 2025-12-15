import React, { useState } from 'react';
import { useProjectStore, FileNode } from '@/lib/store';
import { Folder, FolderOpen, FileCode, FileJson, FileType, ChevronRight, ChevronDown, Upload, Github } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ImportModal } from './ImportModal';

const FileIcon = ({ name }: { name: string }) => {
  if (name.endsWith('.tsx') || name.endsWith('.ts')) return <FileCode className="h-4 w-4 text-blue-400" />;
  if (name.endsWith('.css')) return <FileType className="h-4 w-4 text-blue-300" />;
  if (name.endsWith('.json')) return <FileJson className="h-4 w-4 text-yellow-400" />;
  if (name.endsWith('.md')) return <FileType className="h-4 w-4 text-gray-400" />;
  return <FileType className="h-4 w-4 text-gray-400" />;
};

const FileTreeNode = ({ node, depth = 0 }: { node: FileNode; depth?: number }) => {
  const { activeFileId, selectFile, toggleFolder } = useProjectStore();
  const isActive = activeFileId === node.id;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'folder') {
      toggleFolder(node.id);
    } else {
      selectFile(node.id);
    }
  };

  return (
    <div>
      <div
        className={cn(
          "flex items-center py-1 px-2 cursor-pointer hover:bg-accent/50 text-sm transition-colors select-none",
          isActive && "bg-accent text-accent-foreground",
          depth === 0 && "font-medium"
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={handleClick}
      >
        <span className="mr-1.5 opacity-70">
          {node.type === 'folder' ? (
            node.isOpen ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )
          ) : (
            <span className="w-3.5 inline-block" />
          )}
        </span>
        
        <span className="mr-2">
          {node.type === 'folder' ? (
            node.isOpen ? (
              <FolderOpen className="h-4 w-4 text-primary/80" />
            ) : (
              <Folder className="h-4 w-4 text-primary/80" />
            )
          ) : (
            <FileIcon name={node.name} />
          )}
        </span>
        
        <span className="truncate">{node.name}</span>
      </div>
      
      {node.type === 'folder' && node.isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export function FileTree() {
  const { files } = useProjectStore();
  const [isImportOpen, setIsImportOpen] = useState(false);

  return (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <ImportModal open={isImportOpen} onOpenChange={setIsImportOpen} />
      
      <div className="p-3 border-b border-sidebar-border flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Explorer</span>
        <div className="flex gap-1">
           <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsImportOpen(true)}>
                <Upload className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Import Local Folder</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsImportOpen(true)}>
                <Github className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Clone from GitHub</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <div className="flex-1 overflow-auto py-2">
        {files.map((node) => (
          <FileTreeNode key={node.id} node={node} />
        ))}
      </div>
    </div>
  );
}
