import { useEffect, useRef, useState, useCallback } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import '@xterm/xterm/css/xterm.css';
import { Terminal as TerminalIcon, Play, Square, Trash2, X, Copy, Check, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/lib/store';

interface XTerminalProps {
  isOpen: boolean;
  onClose: () => void;
  onRun: () => void;
  onStop: () => void;
  isRunning: boolean;
  onClear: () => void;
}

const DARK_THEME = {
  background: '#0e1525',
  foreground: '#e4e4e7',
  cursor: '#e4e4e7',
  cursorAccent: '#0e1525',
  selectionBackground: '#3b82f680',
  black: '#1e293b',
  red: '#f87171',
  green: '#4ade80',
  yellow: '#facc15',
  blue: '#60a5fa',
  magenta: '#c084fc',
  cyan: '#22d3ee',
  white: '#e4e4e7',
  brightBlack: '#64748b',
  brightRed: '#fca5a5',
  brightGreen: '#86efac',
  brightYellow: '#fde047',
  brightBlue: '#93c5fd',
  brightMagenta: '#d8b4fe',
  brightCyan: '#67e8f9',
  brightWhite: '#ffffff',
};

const LIGHT_THEME = {
  background: '#ffffff',
  foreground: '#1e293b',
  cursor: '#1e293b',
  cursorAccent: '#ffffff',
  selectionBackground: '#3b82f640',
  black: '#1e293b',
  red: '#dc2626',
  green: '#16a34a',
  yellow: '#ca8a04',
  blue: '#2563eb',
  magenta: '#9333ea',
  cyan: '#0891b2',
  white: '#f1f5f9',
  brightBlack: '#475569',
  brightRed: '#ef4444',
  brightGreen: '#22c55e',
  brightYellow: '#eab308',
  brightBlue: '#3b82f6',
  brightMagenta: '#a855f7',
  brightCyan: '#06b6d4',
  brightWhite: '#ffffff',
};

export function XTerminal({ 
  isOpen, 
  onClose, 
  onRun, 
  onStop, 
  isRunning, 
  onClear 
}: XTerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [copied, setCopied] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [runConfig, setRunConfig] = useState<{
    canRun: boolean;
    suggestion: string;
    language: string;
    entryPoint: string | null;
    missingDependencies: string[];
  } | null>(null);

  const projectId = useProjectStore((state) => state.projectId);

  useEffect(() => {
    if (!isOpen || !terminalRef.current) return;

    const term = new XTerm({
      fontFamily: 'JetBrains Mono, Menlo, Monaco, Consolas, monospace',
      fontSize: 13,
      lineHeight: 1.4,
      cursorBlink: true,
      cursorStyle: 'bar',
      theme: document.documentElement.classList.contains('dark') ? DARK_THEME : LIGHT_THEME,
      allowTransparency: true,
      scrollback: 10000,
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    term.loadAddon(fitAddon);
    term.loadAddon(webLinksAddon);

    term.open(terminalRef.current);
    
    setTimeout(() => {
      fitAddon.fit();
    }, 10);

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    term.writeln('\x1b[34m╔══════════════════════════════════════════════════════╗\x1b[0m');
    term.writeln('\x1b[34m║\x1b[0m  \x1b[1;36mAI Code Assistant Terminal\x1b[0m                          \x1b[34m║\x1b[0m');
    term.writeln('\x1b[34m║\x1b[0m  Click \x1b[32mRun\x1b[0m to execute your code                        \x1b[34m║\x1b[0m');
    term.writeln('\x1b[34m╚══════════════════════════════════════════════════════╝\x1b[0m');
    term.writeln('');

    const handleResize = () => {
      if (fitAddonRef.current) {
        fitAddonRef.current.fit();
      }
    };

    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (terminalRef.current) {
      resizeObserver.observe(terminalRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      term.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!xtermRef.current) return;
    const isDark = document.documentElement.classList.contains('dark');
    xtermRef.current.options.theme = isDark ? DARK_THEME : LIGHT_THEME;
  }, []);

  useEffect(() => {
    if (!isOpen || !projectId) return;

    const fetchRunConfig = async () => {
      try {
        const response = await fetch(`/api/project/${projectId}/run-config`, {
          credentials: 'include',
        });
        if (response.ok) {
          const config = await response.json();
          setRunConfig(config);
        }
      } catch (error) {
        console.error('Failed to fetch run config:', error);
      }
    };

    fetchRunConfig();
  }, [isOpen, projectId]);

  const writeToTerminal = useCallback((text: string, type: 'stdout' | 'stderr' | 'system' = 'stdout') => {
    if (!xtermRef.current) return;

    if (type === 'stderr') {
      xtermRef.current.write(`\x1b[31m${text}\x1b[0m`);
    } else if (type === 'system') {
      xtermRef.current.write(`\x1b[34m${text}\x1b[0m`);
    } else {
      xtermRef.current.write(text);
    }
  }, []);

  const clearTerminal = useCallback(() => {
    if (!xtermRef.current) return;
    xtermRef.current.clear();
    xtermRef.current.write('\x1b[2J\x1b[H');
    onClear();
  }, [onClear]);

  const copyOutput = useCallback(async () => {
    if (!xtermRef.current) return;
    
    const selection = xtermRef.current.getSelection();
    if (selection) {
      await navigator.clipboard.writeText(selection);
    } else {
      const buffer = xtermRef.current.buffer.active;
      let text = '';
      for (let i = 0; i < buffer.length; i++) {
        const line = buffer.getLine(i);
        if (line) {
          text += line.translateToString(true) + '\n';
        }
      }
      await navigator.clipboard.writeText(text.trim());
    }
    
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const scrollToBottom = useCallback(() => {
    if (!xtermRef.current) return;
    xtermRef.current.scrollToBottom();
  }, []);

  const handleRun = useCallback(async () => {
    if (!xtermRef.current || !projectId) return;

    if (runConfig?.missingDependencies && runConfig.missingDependencies.length > 0) {
      setIsInstalling(true);
      xtermRef.current.writeln('');
      xtermRef.current.writeln('\x1b[34m[Smart Run] Detected missing dependencies...\x1b[0m');
      xtermRef.current.writeln(`\x1b[33mInstalling: ${runConfig.missingDependencies.join(', ')}\x1b[0m`);
      xtermRef.current.writeln('');
    }

    xtermRef.current.writeln('');
    xtermRef.current.writeln(`\x1b[32m▶ Running ${runConfig?.entryPoint || 'code'}...\x1b[0m`);
    xtermRef.current.writeln('\x1b[90m─────────────────────────────────────────────────\x1b[0m');
    
    onRun();
    setIsInstalling(false);
  }, [onRun, projectId, runConfig]);

  const handleStop = useCallback(() => {
    if (!xtermRef.current) return;
    xtermRef.current.writeln('');
    xtermRef.current.writeln('\x1b[31m■ Execution stopped\x1b[0m');
    onStop();
  }, [onStop]);

  useEffect(() => {
    (window as any).__terminalWrite = writeToTerminal;
    (window as any).__terminalWriteLn = (text: string, type?: 'stdout' | 'stderr' | 'system') => {
      writeToTerminal(text + '\r\n', type);
    };

    return () => {
      delete (window as any).__terminalWrite;
      delete (window as any).__terminalWriteLn;
    };
  }, [writeToTerminal]);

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
          {isInstalling && (
            <span className="flex items-center gap-1 text-xs text-blue-500">
              <Loader2 className="w-3 h-3 animate-spin" />
              Installing
            </span>
          )}
          {runConfig && !runConfig.canRun && (
            <span className="text-xs text-muted-foreground truncate max-w-[200px]" title={runConfig.suggestion}>
              {runConfig.suggestion}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {isRunning ? (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleStop}
              className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-500/10"
            >
              <Square className="w-3 h-3 mr-1" />
              Stop
            </Button>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRun}
              disabled={!runConfig?.canRun && !runConfig?.entryPoint}
              className={cn(
                "h-7 px-2",
                runConfig?.canRun 
                  ? "text-green-500 hover:text-green-600 hover:bg-green-500/10"
                  : "text-muted-foreground"
              )}
            >
              <Play className="w-3 h-3 mr-1" />
              Run
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={copyOutput}
            className="h-7 w-7"
            title="Copy output"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-green-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={clearTerminal}
            className="h-7 w-7"
            title="Clear terminal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={scrollToBottom}
            className="h-7 w-7"
            title="Scroll to bottom"
          >
            <ChevronDown className="w-3.5 h-3.5" />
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
      <div 
        ref={terminalRef} 
        className="flex-1 p-2"
        style={{ minHeight: '150px' }}
      />
    </div>
  );
}

export function useTerminalOutput() {
  const write = useCallback((text: string, type: 'stdout' | 'stderr' | 'system' = 'stdout') => {
    if ((window as any).__terminalWrite) {
      (window as any).__terminalWrite(text, type);
    }
  }, []);

  const writeln = useCallback((text: string, type: 'stdout' | 'stderr' | 'system' = 'stdout') => {
    if ((window as any).__terminalWriteLn) {
      (window as any).__terminalWriteLn(text, type);
    }
  }, []);

  return { write, writeln };
}
