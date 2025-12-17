import React, { useState, useCallback, useEffect } from 'react';
import { useProjectStore, FileNode } from '@/lib/store';
import { api } from '@/lib/api';
import { Folder, FolderOpen, FileCode, FileJson, FileType, ChevronRight, ChevronDown, Upload, FilePlus, FolderPlus, Trash2, MoreHorizontal, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ImportModal } from './ImportModal';
import { NewFileDialog } from './NewFileDialog';

const FileIcon = ({ name }: { name: string }) => {
  if (name.endsWith('.tsx') || name.endsWith('.ts')) return <FileCode className="h-4 w-4 text-blue-400" />;
  if (name.endsWith('.jsx') || name.endsWith('.js')) return <FileCode className="h-4 w-4 text-yellow-400" />;
  if (name.endsWith('.py')) return <FileCode className="h-4 w-4 text-green-400" />;
  if (name.endsWith('.css')) return <FileType className="h-4 w-4 text-blue-300" />;
  if (name.endsWith('.json')) return <FileJson className="h-4 w-4 text-yellow-400" />;
  if (name.endsWith('.md')) return <FileType className="h-4 w-4 text-gray-400" />;
  if (name.endsWith('.html')) return <FileType className="h-4 w-4 text-orange-400" />;
  return <FileType className="h-4 w-4 text-gray-400" />;
};

interface FileTreeNodeProps {
  node: FileNode;
  depth?: number;
  onDelete: (node: FileNode) => Promise<void>;
  newFileIds?: Set<string>;
}

const FileTreeNode = ({ node, depth = 0, onDelete, newFileIds }: FileTreeNodeProps) => {
  const { activeFileId, openFile, toggleFolder } = useProjectStore();
  const isActive = activeFileId === node.id;
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const isNewFile = newFileIds?.has(node.id) ?? false;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'folder') {
      toggleFolder(node.id);
    } else {
      openFile(node.id);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    
    if (window.confirm(`Delete "${node.name}"? This cannot be undone.`)) {
      setIsDeleting(true);
      try {
        await onDelete(node);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div>
      <div
        className={cn(
          "flex items-center py-1 px-2 cursor-pointer hover:bg-accent/50 text-sm transition-colors select-none group",
          isActive && "bg-accent text-accent-foreground",
          isDeleting && "opacity-50",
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
        
        <span className="truncate flex-1">{node.name}</span>
        
        {isNewFile && (
          <span className="flex items-center mr-1">
            <Sparkles className="h-3 w-3 text-primary animate-pulse" />
          </span>
        )}
        
        {node.id !== 'root' && node.type === 'file' && (
          <DropdownMenu open={showMenu} onOpenChange={setShowMenu}>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                disabled={isDeleting}
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      
      {node.type === 'folder' && node.isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode key={child.id} node={child} depth={depth + 1} onDelete={onDelete} newFileIds={newFileIds} />
          ))}
        </div>
      )}
    </div>
  );
};

export function FileTree() {
  const { files, activeFileId, fileCreationProgress } = useProjectStore();
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFileIds, setNewFileIds] = useState<Set<string>>(new Set());
  
  useEffect(() => {
    const newIds = new Set<string>();
    fileCreationProgress.forEach((progress, fileId) => {
      if (progress.status === 'created') {
        newIds.add(fileId);
      }
    });
    setNewFileIds(newIds);
    
    if (newIds.size > 0) {
      const timer = setTimeout(() => {
        setNewFileIds(new Set());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [fileCreationProgress]);

  const handleDelete = useCallback(async (node: FileNode) => {
    try {
      await api.files.delete(node.id);
      useProjectStore.getState().removeFileFromTree(node.id);
    } catch (error) {
      console.error('Failed to delete file:', error);
      alert('Failed to delete file. Please try again.');
    }
  }, []);

  return (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <ImportModal open={isImportOpen} onOpenChange={setIsImportOpen} />
      <NewFileDialog open={newFileOpen} onOpenChange={setNewFileOpen} type="file" />
      <NewFileDialog open={newFolderOpen} onOpenChange={setNewFolderOpen} type="folder" />
      
      <div className="p-3 border-b border-sidebar-border flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Explorer</span>
        <div className="flex gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setNewFileOpen(true)}>
                <FilePlus className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New File</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setNewFolderOpen(true)}>
                <FolderPlus className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New Folder</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsImportOpen(true)}>
                <Upload className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Import Files</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <div className="flex-1 overflow-auto py-2">
        {files.map((node) => (
          <FileTreeNode key={node.id} node={node} onDelete={handleDelete} newFileIds={newFileIds} />
        ))}
      </div>
    </div>
  );
}
