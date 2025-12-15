import { useProjectStore } from '@/lib/store';
import { Shield, AlertTriangle, CheckCircle, Info, Loader2, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function ArchitectPanel({ onClose }: { onClose: () => void }) {
  const { architectReview } = useProjectStore();

  if (!architectReview) return null;

  return (
    <div className="h-full flex flex-col bg-background border-l border-border w-[350px]">
      <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-semibold">Architect Review</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          {/* Status Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Review Status</span>
              <span className={cn(
                "font-medium capitalize",
                architectReview.status === 'reviewing' && "text-primary animate-pulse",
                architectReview.status === 'completed' && "text-green-500"
              )}>
                {architectReview.status === 'reviewing' ? 'Analyzing Codebase...' : architectReview.status}
              </span>
            </div>
            {architectReview.status === 'reviewing' && (
              <Progress value={45} className="h-1" />
            )}
          </div>

          <AnimatePresence>
            {architectReview.status === 'completed' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Score Card */}
                <div className="p-4 rounded-lg bg-card border border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Code Health Score</span>
                    <span className={cn(
                      "text-2xl font-bold",
                      architectReview.score >= 90 ? "text-green-500" :
                      architectReview.score >= 70 ? "text-yellow-500" : "text-red-500"
                    )}>
                      {architectReview.score}/100
                    </span>
                  </div>
                  <Progress 
                    value={architectReview.score} 
                    className={cn(
                      "h-2",
                      architectReview.score >= 90 ? "bg-green-500/20" : "bg-yellow-500/20"
                    )} 
                  />
                </div>

                {/* Issues List */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    Detected Issues
                  </h3>
                  {architectReview.issues.map((issue, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 rounded-md bg-muted/40 border border-border text-sm space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        {issue.severity === 'critical' ? (
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                        ) : issue.severity === 'warning' ? (
                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                        )}
                        <span className="font-medium">{issue.severity.toUpperCase()}</span>
                      </div>
                      <p className="text-muted-foreground">{issue.message}</p>
                      {issue.file && (
                        <div className="text-xs font-mono bg-background/50 px-2 py-1 rounded w-fit text-primary/80">
                          {issue.file}:{issue.line}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Suggestions */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    Optimization Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {architectReview.suggestions.map((suggestion, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + (i * 0.1) }}
                        className="flex gap-2 text-sm text-muted-foreground"
                      >
                        <span className="text-primary">•</span>
                        {suggestion}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}
