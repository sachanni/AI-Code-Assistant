import { memo, useRef, useEffect, useCallback, CSSProperties } from 'react';
import { FixedSizeList as List, ListChildComponentProps } from 'react-window';
import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MessageContent } from './MessageContent';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

interface VirtualizedMessageListProps {
  messages: Message[];
  isGenerating: boolean;
  containerHeight?: number;
}

const MessageItem = memo(function MessageItem({ 
  message, 
  isGenerating,
  style
}: { 
  message: Message; 
  isGenerating: boolean;
  style?: CSSProperties;
}) {
  return (
    <div style={style}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex gap-3 px-4 py-3",
          message.role === 'user' ? "flex-row-reverse" : "flex-row"
        )}
        data-testid={`message-${message.role}-${message.id}`}
      >
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border",
          message.role === 'user' 
            ? "bg-primary text-primary-foreground border-primary" 
            : "bg-muted text-muted-foreground border-border"
        )}>
          {message.role === 'user' ? (
            <User className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Bot className="w-4 h-4" aria-hidden="true" />
          )}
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
    </div>
  );
});

interface RowData {
  messages: Message[];
  isGenerating: boolean;
}

function Row({ index, style, data }: ListChildComponentProps<RowData>) {
  const { messages, isGenerating } = data;
  const message = messages[index];
  
  if (!message) return <div style={style} />;
  
  return (
    <MessageItem
      message={message}
      isGenerating={isGenerating}
      style={style}
    />
  );
}

const VIRTUALIZATION_THRESHOLD = 50;
const ITEM_HEIGHT = 120;

export const VirtualizedMessageList = memo(function VirtualizedMessageList({
  messages,
  isGenerating,
  containerHeight = 600,
}: VirtualizedMessageListProps) {
  const listRef = useRef<List>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollToItem(messages.length - 1, 'end');
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, messages[messages.length - 1]?.content, scrollToBottom]);

  if (messages.length === 0) {
    return null;
  }

  const shouldVirtualize = messages.length > VIRTUALIZATION_THRESHOLD;

  if (shouldVirtualize) {
    const itemData: RowData = { messages, isGenerating };
    
    return (
      <div
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
        className="h-full"
      >
        <List
          ref={listRef}
          height={containerHeight}
          width="100%"
          itemCount={messages.length}
          itemSize={ITEM_HEIGHT}
          itemData={itemData}
          overscanCount={5}
        >
          {Row}
        </List>
      </div>
    );
  }

  return (
    <div 
      ref={scrollRef}
      className="space-y-6 overflow-auto h-full"
      role="log"
      aria-label="Chat messages"
      aria-live="polite"
    >
      {messages.map((message) => (
        <MessageItem 
          key={message.id} 
          message={message} 
          isGenerating={isGenerating} 
        />
      ))}
    </div>
  );
});
