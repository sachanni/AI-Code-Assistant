import { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Play, Square, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface TerminalLine {
  id: string;
  type: 'stdout' | 'stderr' | 'system' | 'input';
  content: string;
  timestamp: number;
}

interface TerminalProps {
  isOpen: boolean;
  onClose: () => void;
  onRun: () => void;
  onStop: () => void;
  isRunning: boolean;
  lines: TerminalLine[];
  onClear: () => void;
}

export function Terminal({ 
  isOpen, 
  onClose, 
  onRun, 
  onStop, 
  isRunning, 
  lines, 
  onClear 
}: TerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  if (!isOpen) return null;

  return (
    <div className="flex flex-col h-full border-t border-border bg-background">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Terminal</span>
          {isRunning && (
            <span className="flex items-center gap-1 text-xs text-green-500">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Running
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {isRunning ? (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onStop}
              className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-500/10"
            >
              <Square className="w-3 h-3 mr-1" />
              Stop
            </Button>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onRun}
              className="h-7 px-2 text-green-500 hover:text-green-600 hover:bg-green-500/10"
            >
              <Play className="w-3 h-3 mr-1" />
              Run
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClear}
            className="h-7 w-7"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="h-7 w-7"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      
      <ScrollArea className="flex-1 p-3 font-mono text-sm" ref={scrollRef}>
        {lines.length === 0 ? (
          <div className="text-muted-foreground text-center py-8">
            Click "Run" to execute your code
          </div>
        ) : (
          <div className="space-y-0.5">
            {lines.map((line) => (
              <div
                key={line.id}
                className={cn(
                  "whitespace-pre-wrap break-all",
                  line.type === 'stderr' && "text-red-400",
                  line.type === 'system' && "text-blue-400",
                  line.type === 'input' && "text-yellow-400",
                  line.type === 'stdout' && "text-foreground"
                )}
              >
                {line.content}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

export type { TerminalLine };
