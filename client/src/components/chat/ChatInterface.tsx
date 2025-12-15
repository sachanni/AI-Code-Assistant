import { useState, useRef, useEffect } from 'react';
import { useProjectStore } from '@/lib/store';
import { api, chatWs } from '@/lib/api';
import { Send, Bot, User, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function ChatInterface() {
  const { 
    messages, 
    addMessage, 
    isGenerating, 
    setGenerating, 
    appendToLastMessage,
    updateLastMessage,
    projectId,
    sessionId,
    setSessionId,
    setProjectId,
    setProjectName,
    isConnected,
    setConnected,
    completeArchitectReview
  } = useProjectStore();
  
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeProject();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function initializeProject() {
    try {
      await chatWs.connect();
      setConnected(true);

      let currentProjectId = projectId;
      if (!currentProjectId) {
        const projects = await api.projects.list();
        if (projects.length > 0) {
          currentProjectId = projects[0].id;
        } else {
          const newProject = await api.projects.create({ 
            name: 'New Project',
            description: 'Created by AI Code Assistant'
          });
          currentProjectId = newProject.id;
        }
        setProjectId(currentProjectId);
      }

      let currentSessionId = sessionId;
      if (!currentSessionId && currentProjectId) {
        const sessions = await api.chat.getSessions(currentProjectId);
        if (sessions.length > 0) {
          currentSessionId = sessions[0].id;
        } else {
          const newSession = await api.chat.createSession(currentProjectId);
          currentSessionId = newSession.id;
        }
        setSessionId(currentSessionId);
      }

      setError(null);
    } catch (err) {
      console.error('Failed to initialize:', err);
      setError('Failed to connect to AI service. Using offline mode.');
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);

    addMessage({
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    });

    setGenerating(true);

    const responseId = (Date.now() + 1).toString();
    addMessage({
      id: responseId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true
    });

    if (!isConnected || !sessionId) {
      simulateResponse(userMessage);
      return;
    }

    try {
      chatWs.sendMessage(sessionId, userMessage, (data) => {
        switch (data.type) {
          case 'chat:thinking':
            break;
          case 'chat:stream':
            appendToLastMessage(data.chunk || '');
            break;
          case 'chat:complete':
            setGenerating(false);
            break;
          case 'project:updated':
            if (data.name) {
              setProjectName(data.name);
            }
            break;
          case 'chat:error':
            setError(data.error || 'An error occurred');
            setGenerating(false);
            break;
          case 'architect:review':
            if (data.review) {
              completeArchitectReview({
                id: Date.now().toString(),
                score: data.review.score,
                status: 'completed',
                feedback: data.review.feedback,
                issues: (data.review.criticalIssues || []).map((msg: string) => ({
                  severity: 'critical' as const,
                  message: msg
                })),
                suggestions: data.review.suggestions || [],
                criticalIssues: data.review.criticalIssues
              });
            }
            break;
        }
      });
    } catch (err) {
      console.error('Failed to send message:', err);
      setError('Failed to send message');
      setGenerating(false);
    }
  };

  function simulateResponse(userMessage: string) {
    const responseText = `I understand you want to: "${userMessage}"\n\nI'm currently running in offline mode. To enable AI-powered code generation:\n\n1. Ensure the Gemini API key is configured\n2. Refresh the page to reconnect\n\nOnce connected, I can help you generate code, review your project, and answer questions about your codebase.`;
    
    let i = 0;
    const interval = setInterval(() => {
      if (i < responseText.length) {
        appendToLastMessage(responseText[i]);
        i++;
      } else {
        clearInterval(interval);
        setGenerating(false);
      }
    }, 15);
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background border-l border-border" data-testid="chat-interface">
      <div className="p-3 border-b border-border flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="font-semibold text-sm">AI Assistant</span>
        <span className={cn(
          "ml-auto text-xs flex items-center gap-1",
          isConnected ? "text-green-500" : "text-muted-foreground"
        )}>
          <span className={cn(
            "w-1.5 h-1.5 rounded-full",
            isConnected ? "bg-green-500" : "bg-muted-foreground"
          )} />
          {isConnected ? "Connected" : "Offline"}
        </span>
        {isGenerating && (
          <span className="text-xs text-muted-foreground animate-pulse flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            Thinking...
          </span>
        )}
      </div>

      {error && (
        <div className="px-4 py-2 bg-destructive/10 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-3 h-3" />
          {error}
        </div>
      )}

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6">
          {messages.map((message) => (
            <motion.div 
              key={message.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-3",
                message.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
              data-testid={`message-${message.role}-${message.id}`}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border",
                message.role === 'user' ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border"
              )}>
                {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              
              <div className={cn(
                "max-w-[85%] rounded-lg p-3 text-sm leading-relaxed",
                message.role === 'user' 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted/50 border border-border text-foreground"
              )}>
                <div className="whitespace-pre-wrap">{message.content}</div>
                {message.isStreaming && isGenerating && message.role === 'assistant' && (
                  <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse" />
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border bg-background">
        <div className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you want to build..."
            className="min-h-[80px] pr-12 resize-none bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary/50"
            data-testid="input-chat"
          />
          <Button 
            size="icon" 
            className="absolute bottom-2 right-2 h-8 w-8 transition-all"
            onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            data-testid="button-send"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <div className="mt-2 text-[10px] text-center text-muted-foreground">
          AI can make mistakes. Review generated code carefully.
        </div>
      </div>
    </div>
  );
}
