import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { 
  Atom, Server, Layers, Bot, BarChart3, Terminal, Layout, 
  Grid3X3, Clock, Zap, ChevronRight, Sparkles, TerminalSquare
} from 'lucide-react';
import { PROJECT_TEMPLATES, TEMPLATE_CATEGORIES, ProjectTemplate } from '@shared/templates';

const iconMap: Record<string, React.ElementType> = {
  atom: Atom,
  server: Server,
  layers: Layers,
  bot: Bot,
  chart: BarChart3,
  terminal: Terminal,
  layout: Layout,
  grid: Grid3X3,
  'terminal-square': TerminalSquare
};

const categoryIconMap: Record<string, React.ElementType> = {
  grid: Grid3X3,
  layout: Layout,
  server: Server,
  layers: Layers,
  bot: Bot,
  chart: BarChart3,
  terminal: Terminal
};

interface TemplateGalleryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (template: ProjectTemplate) => void;
}

export function TemplateGallery({ open, onOpenChange, onSelectTemplate }: TemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null);

  const filteredTemplates = selectedCategory === 'all' 
    ? PROJECT_TEMPLATES 
    : PROJECT_TEMPLATES.filter(t => t.category === selectedCategory);

  const handleUseTemplate = () => {
    if (selectedTemplate) {
      onSelectTemplate(selectedTemplate);
      onOpenChange(false);
      setSelectedTemplate(null);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'intermediate': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'advanced': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[85vh] p-0 gap-0 bg-slate-900 border-slate-700">
        <DialogHeader className="p-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">Start with a Template</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Choose a pre-configured project to get started quickly
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-56 border-r border-slate-800 p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
              Categories
            </p>
            <nav className="space-y-1">
              {TEMPLATE_CATEGORIES.map((category) => {
                const Icon = categoryIconMap[category.icon] || Grid3X3;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                      selectedCategory === category.id
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-slate-800"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{category.name}</span>
                    {category.id !== 'all' && (
                      <span className="ml-auto text-xs opacity-60">
                        {PROJECT_TEMPLATES.filter(t => t.category === category.id).length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex-1 flex">
            <ScrollArea className="flex-1 p-4">
              <div className="grid grid-cols-2 gap-4">
                {filteredTemplates.map((template) => {
                  const Icon = iconMap[template.icon] || Layout;
                  const isSelected = selectedTemplate?.id === template.id;
                  
                  return (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={cn(
                        "text-left p-4 rounded-xl border transition-all",
                        isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-slate-700 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "p-2.5 rounded-lg",
                          isSelected ? "bg-primary/20" : "bg-slate-700"
                        )}>
                          <Icon className={cn(
                            "w-5 h-5",
                            isSelected ? "text-primary" : "text-slate-400"
                          )} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">
                            {template.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {template.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", getDifficultyColor(template.difficulty))}
                        >
                          {template.difficulty}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {template.estimatedTime}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {template.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-xs rounded-full bg-slate-700 text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                        {template.tags.length > 3 && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-slate-700 text-slate-400">
                            +{template.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>

            {selectedTemplate && (
              <div className="w-72 border-l border-slate-800 p-4 flex flex-col">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    {(() => {
                      const Icon = iconMap[selectedTemplate.icon] || Layout;
                      return (
                        <div className="p-3 rounded-xl bg-primary/10">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                      );
                    })()}
                    <div>
                      <h3 className="font-semibold">{selectedTemplate.name}</h3>
                      <Badge 
                        variant="outline" 
                        className={cn("text-xs mt-1", getDifficultyColor(selectedTemplate.difficulty))}
                      >
                        {selectedTemplate.difficulty}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">
                    {selectedTemplate.description}
                  </p>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                        Tech Stack
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTemplate.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 text-xs rounded-md bg-slate-800 text-slate-300 border border-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                        Included Files
                      </p>
                      <div className="space-y-1">
                        {selectedTemplate.files.slice(0, 5).map((file) => (
                          <div
                            key={file.path}
                            className="flex items-center gap-2 text-xs text-muted-foreground"
                          >
                            <Terminal className="w-3 h-3" />
                            <span className="truncate">{file.path}</span>
                          </div>
                        ))}
                        {selectedTemplate.files.length > 5 && (
                          <p className="text-xs text-muted-foreground pl-5">
                            +{selectedTemplate.files.length - 5} more files
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>Setup time: {selectedTemplate.estimatedTime}</span>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleUseTemplate}
                  className="w-full mt-4 gap-2"
                  size="lg"
                >
                  <Zap className="w-4 h-4" />
                  Use This Template
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
