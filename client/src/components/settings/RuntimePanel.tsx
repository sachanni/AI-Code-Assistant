import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Database, Lock, Key, Plus, Eye, EyeOff, RefreshCw, Server, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function RuntimePanel({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
}) {
  const [showSecret, setShowSecret] = useState<Record<string, boolean>>({});
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [dbStatus, setDbStatus] = useState<'idle' | 'provisioning' | 'ready'>('idle');

  const toggleSecret = (key: string) => {
    setShowSecret(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleProvisionDb = () => {
    setDbStatus('provisioning');
    setTimeout(() => {
      setDbStatus('ready');
    }, 3000);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] bg-background border-l border-border p-0 flex flex-col">
        <div className="p-6 border-b border-border">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Server className="w-5 h-5 text-primary" />
              Runtime Resources
            </SheetTitle>
            <SheetDescription>
              Manage secure environment variables and cloud resources.
            </SheetDescription>
          </SheetHeader>
        </div>

        <Tabs defaultValue="secrets" className="flex-1 flex flex-col">
          <div className="px-6 pt-4">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50">
              <TabsTrigger value="secrets" className="gap-2">
                <Lock className="w-4 h-4" />
                Secrets & Env
              </TabsTrigger>
              <TabsTrigger value="database" className="gap-2">
                <Database className="w-4 h-4" />
                Database
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="secrets" className="flex-1 p-6 space-y-6">
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-md p-3 text-xs text-yellow-500 flex gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <p>Secrets are encrypted (AES-256) and never committed to version control. They are injected into process.env at runtime.</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Environment Variables</Label>
                <Button size="sm" variant="outline" className="h-7 gap-1">
                  <Plus className="w-3.5 h-3.5" />
                  New Secret
                </Button>
              </div>

              <div className="space-y-3">
                {[
                  { key: 'OPENAI_API_KEY', value: 'sk-proj-....................' },
                  { key: 'STRIPE_SECRET_KEY', value: 'sk_test_....................' },
                  { key: 'DATABASE_URL', value: 'postgresql://neondb_owner:...........', locked: true },
                ].map((secret, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card/50 hover:bg-card transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-xs font-medium text-muted-foreground mb-1">
                        {secret.key}
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="text-xs flex-1 truncate bg-muted/50 px-1.5 py-0.5 rounded">
                          {showSecret[secret.key] ? secret.value : '••••••••••••••••••••••••••••••'}
                        </code>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleSecret(secret.key)}>
                        {showSecret[secret.key] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </Button>
                      {secret.locked && (
                        <div className="h-7 w-7 flex items-center justify-center">
                          <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="database" className="flex-1 p-6 space-y-6">
            <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Database className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">PostgreSQL Database</h3>
                    <p className="text-xs text-muted-foreground">Serverless • Auto-scaling</p>
                  </div>
                </div>
                <Badge variant={dbStatus === 'ready' ? 'default' : 'outline'} className={cn(
                  dbStatus === 'ready' ? "bg-green-500 hover:bg-green-600" : ""
                )}>
                  {dbStatus === 'ready' ? 'Active' : dbStatus === 'provisioning' ? 'Provisioning...' : 'Not Configured'}
                </Badge>
              </div>

              {dbStatus === 'idle' && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Provision a managed PostgreSQL database instantly. We'll automatically add the connection string to your Secrets.
                  </p>
                  <Button className="w-full gap-2" onClick={handleProvisionDb}>
                    <Plus className="w-4 h-4" />
                    Provision Database
                  </Button>
                </div>
              )}

              {dbStatus === 'provisioning' && (
                <div className="space-y-4 py-4">
                  <div className="flex flex-col items-center gap-3">
                    <RefreshCw className="w-6 h-6 text-primary animate-spin" />
                    <p className="text-sm font-medium">Setting up your database...</p>
                    <p className="text-xs text-muted-foreground text-center">Allocating storage • Configuring endpoints • Generating credentials</p>
                  </div>
                </div>
              )}

              {dbStatus === 'ready' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-background/50 rounded border border-border">
                      <span className="text-muted-foreground block mb-1">Version</span>
                      <span className="font-mono">Postgres 16</span>
                    </div>
                    <div className="p-2 bg-background/50 rounded border border-border">
                      <span className="text-muted-foreground block mb-1">Region</span>
                      <span className="font-mono">us-east-1</span>
                    </div>
                    <div className="p-2 bg-background/50 rounded border border-border col-span-2">
                      <span className="text-muted-foreground block mb-1">Connection String</span>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-primary">DATABASE_URL</span>
                        <Check className="w-3.5 h-3.5 text-green-500" />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                     <Button variant="outline" className="flex-1 h-8 text-xs">Open Explorer</Button>
                     <Button variant="outline" className="flex-1 h-8 text-xs">Reset Password</Button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="space-y-3">
               <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Usage Stats</h4>
               <div className="space-y-2">
                 <div className="flex justify-between text-xs">
                   <span>Storage</span>
                   <span>45MB / 500MB</span>
                 </div>
                 <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                   <div className="h-full bg-primary w-[9%]" />
                 </div>
               </div>
               <div className="space-y-2">
                 <div className="flex justify-between text-xs">
                   <span>Compute</span>
                   <span>0.5h / 100h</span>
                 </div>
                 <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                   <div className="h-full bg-green-500 w-[1%]" />
                 </div>
               </div>
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
