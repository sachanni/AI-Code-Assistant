import { Button } from "@/components/ui/button";
import { Terminal, Code2, Sparkles, Shield, Play, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Terminal className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg">AI Code Assistant</h1>
              <p className="text-xs text-muted-foreground">v1.0.0 (Beta)</p>
            </div>
          </div>
          <Button asChild>
            <a href="/login">
              Sign In
              <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Build Software with
            <span className="text-primary"> Natural Language</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Describe what you want to build in plain English, and watch as AI generates
            production-ready code across multiple programming languages.
          </p>
          <Button size="lg" asChild>
            <a href="/login">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <FeatureCard
            icon={<Code2 className="w-6 h-6" />}
            title="Multi-Language Support"
            description="Python, JavaScript, TypeScript, React, Node.js, and more"
          />
          <FeatureCard
            icon={<Sparkles className="w-6 h-6" />}
            title="Real-time Streaming"
            description="Watch the AI think and generate code live"
          />
          <FeatureCard
            icon={<Shield className="w-6 h-6" />}
            title="Architect Review"
            description="Built-in code quality checks and best practices"
          />
          <FeatureCard
            icon={<Play className="w-6 h-6" />}
            title="Code Execution"
            description="Run your code directly in the browser"
          />
        </div>

        <div className="bg-muted/30 rounded-xl p-8 border border-border">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4">How It Works</h3>
            <div className="grid md:grid-cols-3 gap-8 mt-8">
              <Step number={1} title="Describe" description="Tell the AI what you want to build" />
              <Step number={2} title="Generate" description="AI creates complete, runnable code" />
              <Step number={3} title="Run" description="Execute and iterate on your code" />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Powered by Google Gemini AI
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl border border-border bg-card">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center mx-auto mb-3">
        {number}
      </div>
      <h4 className="font-semibold mb-1">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
