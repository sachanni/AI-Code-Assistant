import { FileTree } from "@/components/files/FileTree";
import { MonacoEditor } from "@/components/editor/MonacoEditor";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { ArchitectPanel } from "@/components/architect/ArchitectPanel";
import { RuntimePanel } from "@/components/settings/RuntimePanel";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Terminal, Settings, Play, Share2, Shield, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProjectStore } from "@/lib/store";
import { useState } from "react";

export default function Home() {
  const { startArchitectReview, completeArchitectReview, architectReview } = useProjectStore();
  const [showArchitect, setShowArchitect] = useState(false);
  const [showRuntime, setShowRuntime] = useState(false);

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
          <Button variant="ghost" size="sm" className="h-8 gap-2 text-muted-foreground hover:text-foreground">
            <Play className="w-3.5 h-3.5" />
            <span className="text-xs">Run</span>
          </Button>
          <Button variant="outline" size="sm" className="h-8 gap-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
            <Share2 className="w-3.5 h-3.5" />
            <span className="text-xs">Share</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
            <Settings className="w-4 h-4" />
          </Button>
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
          
          {/* Editor Area */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <MonacoEditor />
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
