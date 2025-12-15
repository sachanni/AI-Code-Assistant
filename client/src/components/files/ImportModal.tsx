import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Github, Upload, FolderUp, Search, Loader2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ImportModal({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleImport = () => {
    setIsLoading(true);
    // Simulate import delay
    setTimeout(() => {
      setIsLoading(false);
      onOpenChange(false);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-card border-border">
        <DialogHeader>
          <DialogTitle>Import Project</DialogTitle>
          <DialogDescription>
            Bring your existing code into the AI Assistant. We'll analyze the structure and context automatically.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="github" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="github" className="flex items-center gap-2">
              <Github className="w-4 h-4" />
              GitHub Repo
            </TabsTrigger>
            <TabsTrigger value="local" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Local Folder
            </TabsTrigger>
          </TabsList>

          <TabsContent value="github" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Repository URL</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="https://github.com/username/repo" 
                  className="bg-muted/30"
                />
              </div>
              <p className="text-[10px] text-muted-foreground">
                Supports public and private repositories (requires auth).
              </p>
            </div>
            
            <div className="rounded-md border border-border bg-muted/20 p-3">
              <div className="flex items-center gap-2 mb-2">
                <Search className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium">AI Analysis Preview</span>
              </div>
              <div className="space-y-1">
                <div className="h-2 w-3/4 bg-muted rounded animate-pulse" />
                <div className="h-2 w-1/2 bg-muted rounded animate-pulse" />
              </div>
            </div>

            <Button className="w-full gap-2" onClick={handleImport} disabled={isLoading}>
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLoading ? 'Cloning & Analyzing...' : 'Clone Repository'}
            </Button>
          </TabsContent>

          <TabsContent value="local" className="space-y-4 py-4">
            <div 
              className="border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-muted/20 transition-colors cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <FolderUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-sm font-medium mb-1">Drag folder here</h3>
              <p className="text-xs text-muted-foreground mb-4">or click to browse</p>
              <Button variant="outline" size="sm">Select Folder</Button>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground p-2 bg-yellow-500/10 text-yellow-500 rounded border border-yellow-500/20">
              <span className="font-bold">Note:</span>
              We'll parse package.json to understand dependencies.
            </div>

            <Button className="w-full" onClick={handleImport} disabled={isLoading}>
               {isLoading ? 'Uploading...' : 'Upload Project'}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
