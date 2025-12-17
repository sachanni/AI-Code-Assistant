import { useState, useRef, useEffect } from 'react';
import { useProjectStore, FileNode } from '@/lib/store';
import { api, chatWs } from '@/lib/api';
import { Send, Bot, User, Sparkles, Loader2, AlertCircle, LayoutTemplate, Zap, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { TemplateGallery } from '@/components/templates/TemplateGallery';
import { ProjectTemplate } from '@shared/templates';
import { MessageContent } from './MessageContent';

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
    completeArchitectReview,
    addFileToTree,
    resetProjectState,
    aiStatus,
    setAIStatus,
    setFileCreationProgress,
    clearFileCreationProgress,
    setPendingAutoOpen,
    openFile
  } = useProjectStore();
  
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const firstCreatedFileRef = useRef<string | null>(null);
  const createdFilesCountRef = useRef<number>(0);
  const lastUserMessageRef = useRef<string | null>(null);
  const idleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      let currentProject = null;
      
      if (!currentProjectId) {
        const projects = await api.projects.list();
        if (projects.length > 0) {
          currentProjectId = projects[0].id;
          currentProject = projects[0];
        } else {
          const newProject = await api.projects.create({ 
            name: 'New Project',
            description: 'Created by AI Code Assistant'
          });
          currentProjectId = newProject.id;
          currentProject = newProject;
        }
        setProjectId(currentProjectId);
        if (currentProject?.name) {
          setProjectName(currentProject.name);
        }
      }

      if (currentProjectId) {
        useProjectStore.getState().setFiles([
          {
            id: 'root',
            name: currentProject?.name || 'project',
            type: 'folder',
            path: '',
            isOpen: true,
            children: []
          }
        ]);
        
        const files = await api.files.list(currentProjectId);
        if (files && files.length > 0) {
          for (const file of files) {
            addFileToTree({
              id: file.id,
              path: file.path,
              content: file.content || '',
              language: file.language || undefined
            });
          }
          
          const firstFile = files.find(f => f.path && !f.path.endsWith('/'));
          if (firstFile) {
            useProjectStore.getState().openFile(firstFile.id);
          }
        }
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
    lastUserMessageRef.current = userMessage;
    
    firstCreatedFileRef.current = null;
    createdFilesCountRef.current = 0;
    clearFileCreationProgress();
    
    if (idleTimeoutRef.current) {
      clearTimeout(idleTimeoutRef.current);
      idleTimeoutRef.current = null;
    }

    addMessage({
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    });

    setGenerating(true);
    setAIStatus('thinking');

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
            setAIStatus('thinking');
            break;
          case 'chat:stream':
            {
              const currentStatus = useProjectStore.getState().aiStatus;
              if (currentStatus === 'thinking') {
                setAIStatus('generating');
              }
            }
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
            if (idleTimeoutRef.current) {
              clearTimeout(idleTimeoutRef.current);
              idleTimeoutRef.current = null;
            }
            setError(data.error || 'An error occurred');
            setGenerating(false);
            setAIStatus('error');
            break;
          case 'architect:review':
            setAIStatus('reviewing');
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
          case 'file:created':
          case 'file:updated':
            if (data.file) {
              setAIStatus('creating_files');
              createdFilesCountRef.current++;
              
              if (createdFilesCountRef.current === 1) {
                firstCreatedFileRef.current = data.file.id;
              }
              
              setFileCreationProgress(data.file.id, {
                fileId: data.file.id,
                path: data.file.path,
                status: 'created'
              });
              
              addFileToTree({
                id: data.file.id,
                path: data.file.path,
                content: data.file.content,
                language: data.file.language,
              });
            }
            break;
          case 'files:synced':
            {
              const currentStatus = useProjectStore.getState().aiStatus;
              if (currentStatus === 'error') {
                break;
              }
              if (firstCreatedFileRef.current) {
                openFile(firstCreatedFileRef.current);
              }
              setAIStatus('complete');
              if (idleTimeoutRef.current) {
                clearTimeout(idleTimeoutRef.current);
              }
              idleTimeoutRef.current = setTimeout(() => {
                setAIStatus('idle');
                idleTimeoutRef.current = null;
              }, 2000);
            }
            break;
        }
      });
    } catch (err) {
      console.error('Failed to send message:', err);
      setError('Failed to send message');
      setGenerating(false);
      setAIStatus('error');
    }
  };

  function simulateResponse(userMessage: string) {
    const responseText = `I understand you want to: "${userMessage}"\n\nI'm currently running in offline mode. To enable AI-powered code generation:\n\n1. Ensure the Gemini API key is configured\n2. Refresh the page to reconnect\n\nOnce connected, I can help you generate code, review your project, and answer questions about your codebase.`;
    
    setAIStatus('generating');
    let i = 0;
    const interval = setInterval(() => {
      if (i < responseText.length) {
        appendToLastMessage(responseText[i]);
        i++;
      } else {
        clearInterval(interval);
        setGenerating(false);
        setAIStatus('complete');
        if (idleTimeoutRef.current) {
          clearTimeout(idleTimeoutRef.current);
        }
        idleTimeoutRef.current = setTimeout(() => {
          setAIStatus('idle');
          idleTimeoutRef.current = null;
        }, 2000);
      }
    }, 15);
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleRetry = () => {
    if (lastUserMessageRef.current && !isGenerating) {
      setInput(lastUserMessageRef.current);
      setError(null);
      setAIStatus('idle');
    }
  };

  const handleSelectTemplate = async (template: ProjectTemplate) => {
    setIsLoadingTemplate(true);
    setError(null);
    
    try {
      resetProjectState();
      
      const result = await api.templates.createFromTemplate(template.id, template.name);
      
      setProjectId(result.project.id);
      setProjectName(result.project.name);
      setSessionId(result.session.id);
      
      for (const file of result.files) {
        addFileToTree({
          id: file.id,
          path: file.path,
          content: file.content,
          language: file.language || undefined
        });
      }
      
      addMessage({
        id: Date.now().toString(),
        role: 'assistant',
        content: `I've set up a **${template.name}** project for you with ${result.files.length} files.\n\nThe project includes:\n${result.files.map(f => `- \`${f.path}\``).join('\n')}\n\nYou can now browse the files in the explorer and start editing. Tell me what you'd like to add or modify!`,
        timestamp: Date.now()
      });
      
    } catch (err) {
      console.error('Failed to create project from template:', err);
      setError('Failed to create project from template');
    } finally {
      setIsLoadingTemplate(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background border-l border-border" data-testid="chat-interface">
      <div className="p-3 border-b border-border flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="font-semibold text-sm">AI Assistant</span>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto h-7 text-xs gap-1 text-muted-foreground hover:text-primary"
          onClick={() => setShowTemplateGallery(true)}
          disabled={isLoadingTemplate}
        >
          {isLoadingTemplate ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <LayoutTemplate className="w-3 h-3" />
          )}
          Templates
        </Button>
        <span 
          className={cn(
            "text-xs flex items-center gap-1",
            isConnected ? "text-green-500" : "text-muted-foreground"
          )}
          role="status"
          aria-live="polite"
          aria-label={isConnected ? "Connected to AI service" : "Offline mode"}
        >
          <span 
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              isConnected ? "bg-green-500" : "bg-muted-foreground"
            )}
            aria-hidden="true"
          />
          {isConnected ? "Connected" : "Offline"}
        </span>
        {isGenerating && (
          <span 
            className="text-xs text-muted-foreground animate-pulse flex items-center gap-1"
            role="status"
            aria-live="polite"
          >
            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
            {aiStatus === 'thinking' && 'Thinking...'}
            {aiStatus === 'generating' && 'Generating code...'}
            {aiStatus === 'creating_files' && 'Creating files...'}
            {aiStatus === 'reviewing' && 'Reviewing code...'}
            {aiStatus === 'idle' && 'Processing...'}
          </span>
        )}
        {aiStatus === 'complete' && !isGenerating && (
          <span 
            className="text-xs text-green-500 flex items-center gap-1"
            role="status"
            aria-live="polite"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" aria-hidden="true" />
            Done
          </span>
        )}
      </div>

      {error && (
        <div 
          className="px-4 py-2 bg-destructive/10 text-destructive text-xs flex items-center gap-2"
          role="alert"
          aria-live="assertive"
        >
          <AlertCircle className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
          <span className="flex-1">{error}</span>
          {lastUserMessageRef.current && !isGenerating && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs gap-1 hover:bg-destructive/20"
              onClick={handleRetry}
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </Button>
          )}
        </div>
      )}

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="p-3 rounded-xl bg-primary/10 mb-4">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Hello! I'm your AI Code Assistant.</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-[280px]">
              Describe what you want to build, and I'll generate the code for you.
            </p>
            
            <div className="w-full max-w-[280px] space-y-3">
              <Button
                variant="outline"
                className="w-full gap-2 h-11 border-primary/20 hover:bg-primary/10 hover:text-primary"
                onClick={() => setShowTemplateGallery(true)}
                disabled={isLoadingTemplate}
              >
                {isLoadingTemplate ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LayoutTemplate className="w-4 h-4" />
                )}
                Start from Template
              </Button>
              
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="flex-1 h-px bg-border" />
                <span>or describe your project</span>
                <div className="flex-1 h-px bg-border" />
              </div>
              
              <div className="space-y-2">
                {[
                  "Build a todo app with React",
                  "Create a REST API with Express",
                  "Make a landing page"
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="w-full text-left px-3 py-2 text-xs rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <Zap className="w-3 h-3 inline-block mr-2 text-primary" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div 
            className="space-y-6"
            role="log"
            aria-label="Chat messages"
            aria-live="polite"
          >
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
                  {message.role === 'assistant' ? (
                    <MessageContent 
                      content={message.content} 
                      isStreaming={message.isStreaming && isGenerating}
                    />
                  ) : (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </ScrollArea>
      
      <TemplateGallery 
        open={showTemplateGallery} 
        onOpenChange={setShowTemplateGallery}
        onSelectTemplate={handleSelectTemplate}
      />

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
            aria-label={isGenerating ? "Generating response..." : "Send message"}
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="mt-2 text-[10px] text-center text-muted-foreground">
          AI can make mistakes. Review generated code carefully.
        </div>
      </div>
    </div>
  );
}
