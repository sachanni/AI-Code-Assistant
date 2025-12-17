import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProjectStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Loader2, FileCode, FolderPlus } from 'lucide-react';

interface NewFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'file' | 'folder';
  parentPath?: string;
}

export function NewFileDialog({ open, onOpenChange, type, parentPath = '' }: NewFileDialogProps) {
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { projectId, addFileToTree, openFile } = useProjectStore();

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (!projectId) {
      setError('No project selected');
      return;
    }

    const invalidChars = /[<>:"|?*\\]/;
    if (invalidChars.test(name)) {
      setError('Name contains invalid characters');
      return;
    }

    if (type === 'file' && !name.includes('.')) {
      setError('File name must include an extension (e.g., .ts, .js, .py)');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const path = parentPath ? `${parentPath}/${name}` : name;
      
      const existingFiles = await api.files.list(projectId);
      const checkPath = type === 'folder' ? `${path}/.gitkeep` : path;
      
      if (existingFiles.some(f => f.path === checkPath || f.path === path)) {
        setError(`A ${type} with this name already exists`);
        setIsCreating(false);
        return;
      }
      
      if (type === 'folder' && existingFiles.some(f => f.path.startsWith(`${path}/`))) {
        setError('A folder with this name already exists');
        setIsCreating(false);
        return;
      }
      
      if (type === 'file') {
        const extension = name.split('.').pop()?.toLowerCase() || '';
        let language = 'plaintext';
        let defaultContent = '';
        
        switch (extension) {
          case 'ts':
          case 'tsx':
            language = 'typescript';
            defaultContent = '// New TypeScript file\n';
            break;
          case 'js':
          case 'jsx':
            language = 'javascript';
            defaultContent = '// New JavaScript file\n';
            break;
          case 'py':
            language = 'python';
            defaultContent = '# New Python file\n';
            break;
          case 'css':
            language = 'css';
            defaultContent = '/* New CSS file */\n';
            break;
          case 'html':
            language = 'html';
            defaultContent = '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Document</title>\n</head>\n<body>\n  \n</body>\n</html>';
            break;
          case 'json':
            language = 'json';
            defaultContent = '{\n  \n}';
            break;
          case 'md':
            language = 'markdown';
            defaultContent = '# New Document\n';
            break;
        }

        const file = await api.files.create(projectId, {
          path,
          content: defaultContent,
          language
        });

        addFileToTree({
          id: file.id,
          path: file.path,
          content: file.content || defaultContent,
          language: file.language || language
        });

        openFile(file.id);
      } else {
        const gitkeepPath = `${path}/.gitkeep`;
        
        const file = await api.files.create(projectId, {
          path: gitkeepPath,
          content: '',
          language: 'plaintext'
        });

        addFileToTree({
          id: file.id,
          path: file.path,
          content: '',
          language: 'plaintext'
        });
      }
      
      setName('');
      onOpenChange(false);
    } catch (err) {
      console.error('Failed to create:', err);
      setError('Failed to create. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === 'file' ? (
              <FileCode className="w-5 h-5 text-primary" />
            ) : (
              <FolderPlus className="w-5 h-5 text-primary" />
            )}
            New {type === 'file' ? 'File' : 'Folder'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              {type === 'file' ? 'File name (include extension)' : 'Folder name'}
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={type === 'file' ? 'example.ts' : 'components'}
              autoFocus
            />
            {parentPath && (
              <p className="text-xs text-muted-foreground">
                Will be created in: {parentPath}/
              </p>
            )}
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={isCreating}>
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
