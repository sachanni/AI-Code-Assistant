import { useMemo, memo } from 'react';
import { FileCode, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface MessageContentProps {
  content: string;
  isStreaming?: boolean;
}

const LANGUAGE_LABELS: Record<string, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  python: 'Python',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
  tsx: 'TypeScript React',
  jsx: 'JavaScript React',
  bash: 'Shell',
  sql: 'SQL',
  plaintext: 'Plain Text',
};

interface ParsedBlock {
  type: 'text' | 'file';
  content: string;
  filename?: string;
  language?: string;
}

function parseMessageContent(content: string): ParsedBlock[] {
  const blocks: ParsedBlock[] = [];
  const lines = content.split('\n');
  
  let currentText = '';
  let currentFile: { filename: string; language: string; content: string[] } | null = null;
  let inCodeBlock = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.startsWith('### ') && !inCodeBlock) {
      if (currentText.trim()) {
        blocks.push({ type: 'text', content: currentText.trim() });
        currentText = '';
      }
      
      const filename = line.substring(4).trim().replace(/`/g, '');
      currentFile = { filename, language: '', content: [] };
      continue;
    }
    
    if (line.startsWith('```') && currentFile) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        currentFile.language = line.substring(3).trim() || 'plaintext';
        continue;
      } else {
        inCodeBlock = false;
        blocks.push({
          type: 'file',
          filename: currentFile.filename,
          language: currentFile.language,
          content: currentFile.content.join('\n')
        });
        currentFile = null;
        continue;
      }
    }
    
    if (inCodeBlock && currentFile) {
      currentFile.content.push(line);
    } else if (!currentFile) {
      currentText += line + '\n';
    }
  }
  
  if (currentText.trim()) {
    blocks.push({ type: 'text', content: currentText.trim() });
  }
  
  if (currentFile && currentFile.content.length > 0) {
    blocks.push({
      type: 'file',
      filename: currentFile.filename,
      language: currentFile.language,
      content: currentFile.content.join('\n')
    });
  }
  
  return blocks;
}

const LANGUAGE_COLORS: Record<string, string> = {
  typescript: 'text-blue-400',
  javascript: 'text-yellow-400',
  python: 'text-green-400',
  html: 'text-orange-400',
  css: 'text-pink-400',
  json: 'text-gray-400',
  tsx: 'text-blue-400',
  jsx: 'text-yellow-400',
  bash: 'text-emerald-400',
  sql: 'text-purple-400',
};

const FileCard = memo(function FileCard({ 
  filename, 
  language, 
  isStreaming 
}: { 
  filename: string; 
  language: string; 
  isStreaming?: boolean 
}) {
  const langLower = language.toLowerCase();
  const languageColor = LANGUAGE_COLORS[langLower] || 'text-primary';
  const languageLabel = LANGUAGE_LABELS[langLower] || language || 'file';
  const statusText = isStreaming ? 'Creating file...' : 'File created successfully';

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 py-2 px-3 rounded-lg bg-muted/30 border border-border/50 my-2"
      role="listitem"
      aria-label={`${filename} - ${statusText}`}
    >
      <div 
        className={cn("flex-shrink-0", languageColor)}
        aria-hidden="true"
      >
        <FileCode className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-foreground truncate">{filename}</span>
          <span 
            className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded"
            aria-label={`Language: ${languageLabel}`}
          >
            {language || 'file'}
          </span>
        </div>
      </div>
      <div className="flex-shrink-0" aria-live="polite">
        {isStreaming ? (
          <Loader2 
            className="w-4 h-4 animate-spin text-primary" 
            aria-label="Creating file"
          />
        ) : (
          <Check 
            className="w-4 h-4 text-green-500" 
            aria-label="File created"
          />
        )}
      </div>
    </motion.div>
  );
});

function escapeHtml(text: string): string {
  const escapeMap: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, char => escapeMap[char]);
}

function formatMarkdown(text: string): string {
  const escaped = escapeHtml(text);
  
  const lines = escaped.split('\n');
  const output: string[] = [];
  let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;
  
  function flushList() {
    if (currentList) {
      const tag = currentList.type;
      const listClass = tag === 'ul' ? 'ml-4 list-disc space-y-1' : 'ml-4 list-decimal space-y-1';
      output.push(`<${tag} class="${listClass}" role="list">${currentList.items.map(item => `<li>${item}</li>`).join('')}</${tag}>`);
      currentList = null;
    }
  }
  
  for (const line of lines) {
    const unorderedMatch = line.match(/^- (.+)$/);
    const orderedMatch = line.match(/^(\d+)\. (.+)$/);
    
    if (unorderedMatch) {
      if (currentList && currentList.type !== 'ul') {
        flushList();
      }
      if (!currentList) {
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(unorderedMatch[1]);
    } else if (orderedMatch) {
      if (currentList && currentList.type !== 'ol') {
        flushList();
      }
      if (!currentList) {
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(orderedMatch[2]);
    } else {
      flushList();
      if (line.trim()) {
        output.push(line);
      } else {
        output.push('<br />');
      }
    }
  }
  
  flushList();
  
  let result = output.join('<br />');
  
  result = result.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  result = result.replace(/\*(.*?)\*/g, '<em>$1</em>');
  result = result.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-xs font-mono">$1</code>');
  result = result.replace(/(<br \/>)+/g, '<br />');
  result = result.replace(/^<br \/>|<br \/>$/g, '');
  
  return result;
}

const TextBlock = memo(function TextBlock({ content }: { content: string }) {
  const formattedContent = useMemo(() => formatMarkdown(content), [content]);

  return (
    <div 
      className="text-sm leading-relaxed"
      dangerouslySetInnerHTML={{ __html: formattedContent }}
    />
  );
});

export const MessageContent = memo(function MessageContent({ content, isStreaming }: MessageContentProps) {
  const blocks = useMemo(() => parseMessageContent(content), [content]);
  
  const fileBlocks = useMemo(() => blocks.filter(b => b.type === 'file'), [blocks]);
  const textBlocks = useMemo(() => blocks.filter(b => b.type === 'text'), [blocks]);
  const fileCount = fileBlocks.length;
  const statusMessage = isStreaming ? 'AI is generating content...' : `Generated ${fileCount} file${fileCount !== 1 ? 's' : ''}`;
  
  if (blocks.length === 0 && isStreaming) {
    return (
      <div 
        className="flex items-center gap-2 text-sm text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        <span>Thinking...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {blocks.map((block, index) => {
          if (block.type === 'text') {
            return (
              <motion.div
                key={`text-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <TextBlock content={block.content} />
              </motion.div>
            );
          }
          return null;
        })}
      </AnimatePresence>
      
      {fileCount > 0 && (
        <div 
          role="list" 
          aria-label={statusMessage}
          className="space-y-1"
        >
          <AnimatePresence mode="popLayout">
            {fileBlocks.map((block, index) => {
              const isLastFile = index === fileBlocks.length - 1;
              return (
                <FileCard
                  key={`file-${block.filename}-${index}`}
                  filename={block.filename!}
                  language={block.language || 'plaintext'}
                  isStreaming={isStreaming && isLastFile}
                />
              );
            })}
          </AnimatePresence>
        </div>
      )}
      
      {isStreaming && blocks.length > 0 && blocks[blocks.length - 1].type !== 'file' && (
        <span 
          className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse" 
          aria-hidden="true"
        />
      )}
    </div>
  );
});
