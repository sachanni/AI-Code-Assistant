import { FileTree } from "@/components/files/FileTree";
import { MonacoEditor } from "@/components/editor/MonacoEditor";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { ArchitectPanel } from "@/components/architect/ArchitectPanel";
import { RuntimePanel } from "@/components/settings/RuntimePanel";
import { XTerminal, useTerminalOutput } from "@/components/terminal/XTerminal";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Terminal, Play, Share2, Shield, Database, Square, LogOut, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useProjectStore } from "@/lib/store";
import { useAuth } from "@/hooks/use-auth";
import { chatWs } from "@/lib/api";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useTabsPersistence } from "@/hooks/useTabsPersistence";
import { useState, useCallback } from "react";

export default function Home() {
  const { 
    startArchitectReview, 
    completeArchitectReview, 
    architectReview,
    files,
    activeFileId,
    terminalOpen,
    isExecuting,
    currentJobId,
    setTerminalOpen,
    clearTerminal,
    setExecuting,
    setCurrentJobId,
    projectId,
  } = useProjectStore();
  const { writeln } = useTerminalOutput();
  const { user } = useAuth();
  useTabsPersistence();
  const [showArchitect, setShowArchitect] = useState(false);
  const [showRuntime, setShowRuntime] = useState(false);

  const findFileById = useCallback((nodes: typeof files, id: string): typeof files[0] | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findFileById(node.children, id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const handleRunCode = useCallback(() => {
    if (!projectId) {
      writeln('No project selected', 'system');
      setTerminalOpen(true);
      return;
    }

    const jobId = `job-${Date.now()}`;
    setCurrentJobId(jobId);
    setExecuting(true);
    setTerminalOpen(true);

    chatWs.smartExecute(jobId, projectId, (data) => {
      if (data.type === 'execute:analyzing') {
        writeln('Analyzing project...', 'system');
      } else if (data.type === 'execute:config') {
        const config = data.config;
        if (config?.entryPoint) {
          writeln(`Detected: ${config.language} project`, 'system');
          writeln(`Entry point: ${config.entryPoint}`, 'system');
          if (config.missingDependencies?.length > 0) {
            writeln(`Missing packages: ${config.missingDependencies.join(', ')}`, 'system');
          }
        }
      } else if (data.type === 'execute:installing') {
        writeln(`\nInstalling dependencies: ${data.packages?.join(', ') || ''}...`, 'system');
      } else if (data.type === 'execute:started') {
        const cmd = data.command || 'code';
        writeln(`\nRunning: ${cmd}`, 'system');
        writeln('─────────────────────────────────────────────────', 'system');
      } else if (data.type === 'execute:output') {
        const type = data.stream === 'stderr' ? 'stderr' : 'stdout';
        if ((window as any).__terminalWrite) {
          (window as any).__terminalWrite(data.data || '', type);
        }
      } else if (data.type === 'execute:complete') {
        const status = data.exitCode === 0 ? 'completed successfully' : `exited with code ${data.exitCode}`;
        writeln(`\nProcess ${status} (${data.duration}ms)`, 'system');
        setExecuting(false);
        setCurrentJobId(null);
      } else if (data.type === 'execute:error' || data.type === 'execute:timeout') {
        writeln(data.error || 'Execution failed', 'stderr');
        setExecuting(false);
        setCurrentJobId(null);
      }
    });
  }, [projectId, writeln, setTerminalOpen, setExecuting, setCurrentJobId]);

  const handleStopExecution = useCallback(() => {
    if (currentJobId) {
      chatWs.stopExecution(currentJobId);
      writeln('Execution stopped by user', 'system');
      setExecuting(false);
      setCurrentJobId(null);
    }
  }, [currentJobId, writeln, setExecuting, setCurrentJobId]);

  const handleRunArchitect = () => {
    setShowArchitect(true);
    startArchitectReview();
    
    // Simulate Architect Analysis
    setTimeout(() => {
      completeArchitectReview({
        id: Date.now().toString(),
        score: 85,
        status: 'completed',
        issues: [
          {
            severity: 'warning',
            message: 'Component is re-rendering unnecessarily due to missing useMemo',
            file: 'src/components/ChatInterface.tsx',
            line: 45
          },
          {
            severity: 'info',
            message: 'Consider extracting inline styles to Tailwind classes',
            file: 'src/App.tsx',
            line: 12
          }
        ],
        suggestions: [
          'Implement virtual scrolling for large message lists',
          'Add error boundary for component isolation',
          'Optimize bundle size by lazy loading heavy components'
        ]
      });
    }, 2500);
  };

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-12 border-b border-border flex items-center justify-between px-4 bg-background z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Terminal className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm leading-none">AI Code Assistant</span>
            <span className="text-[10px] text-muted-foreground">v1.0.0 (Beta)</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 gap-2 text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setShowRuntime(true)}
          >
            <Database className="w-3.5 h-3.5" />
            <span className="text-xs">Runtime</span>
          </Button>

          <Button 
            variant="outline" 
            size="sm"  
            className="h-8 gap-2 border-primary/20 hover:bg-primary/10 hover:text-primary"
            onClick={handleRunArchitect}
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="text-xs">Architect Review</span>
          </Button>
          <div className="w-px h-4 bg-border mx-1" />
          {isExecuting ? (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 gap-2 text-red-500 hover:text-red-600 hover:bg-red-500/10"
              onClick={handleStopExecution}
            >
              <Square className="w-3.5 h-3.5" />
              <span className="text-xs">Stop</span>
            </Button>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 gap-2 text-green-500 hover:text-green-600 hover:bg-green-500/10"
              onClick={handleRunCode}
            >
              <Play className="w-3.5 h-3.5" />
              <span className="text-xs">Run</span>
            </Button>
          )}
          <Button variant="outline" size="sm" className="h-8 gap-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
            <Share2 className="w-3.5 h-3.5" />
            <span className="text-xs">Share</span>
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 gap-2 text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => {
              const projectId = useProjectStore.getState().projectId;
              if (projectId) {
                window.open(`/api/project/${projectId}/export`, '_blank');
              }
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="text-xs hidden sm:inline">Export</span>
          </Button>
          
          <div className="w-px h-4 bg-border mx-1" />
          
          <ThemeToggle />
          
          <div className="w-px h-4 bg-border mx-1" />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 gap-2 px-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || 'User'} />
                  <AvatarFallback className="text-xs">
                    {user?.firstName?.[0] || user?.email?.[0] || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs max-w-[100px] truncate hidden sm:inline">
                  {user?.firstName || user?.email?.split('@')[0] || 'User'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                  window.location.href = "/";
                }}
                className="flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <RuntimePanel open={showRuntime} onOpenChange={setShowRuntime} />
        <ResizablePanelGroup direction="horizontal">
          
          {/* File Explorer */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="min-w-[200px]">
            <FileTree />
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          {/* Editor Area with Terminal */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={terminalOpen ? 70 : 100} minSize={30}>
                <MonacoEditor />
              </ResizablePanel>
              
              {terminalOpen && (
                <>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={30} minSize={15} maxSize={50}>
                    <XTerminal
                      isOpen={terminalOpen}
                      onClose={() => setTerminalOpen(false)}
                      onRun={handleRunCode}
                      onStop={handleStopExecution}
                      isRunning={isExecuting}
                      onClear={clearTerminal}
                    />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          {/* Chat Panel */}
          <ResizablePanel defaultSize={30} minSize={20} maxSize={40}>
            {showArchitect ? (
              <ArchitectPanel onClose={() => setShowArchitect(false)} />
            ) : (
              <ChatInterface />
            )}
          </ResizablePanel>
          
        </ResizablePanelGroup>
      </div>

      {/* Status Bar */}
      <footer className="h-6 border-t border-border bg-muted/30 flex items-center justify-between px-3 text-[10px] text-muted-foreground select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Ready
          </span>
          <span>master*</span>
        </div>
        <div className="flex items-center gap-3">
          <span>TypeScript React</span>
          <span>UTF-8</span>
          <span>Ln 1, Col 1</span>
        </div>
      </footer>
    </div>
  );
}
