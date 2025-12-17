export interface TemplateFile {
  path: string;
  content: string;
  language: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: 'frontend' | 'backend' | 'fullstack' | 'ai' | 'data' | 'utility';
  icon: string;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  files: TemplateFile[];
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'react-starter',
    name: 'React + TypeScript',
    description: 'Modern React application with TypeScript, Vite, and TailwindCSS. Perfect for building interactive web applications.',
    category: 'frontend',
    icon: 'atom',
    tags: ['React', 'TypeScript', 'Vite', 'TailwindCSS'],
    difficulty: 'beginner',
    estimatedTime: '5 min',
    files: [
      {
        path: 'src/App.tsx',
        language: 'typescript',
        content: `import { useState } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold text-white">
          Welcome to React + TypeScript
        </h1>
        <p className="text-slate-400">
          Edit <code className="bg-slate-700 px-2 py-1 rounded">src/App.tsx</code> to get started
        </p>
        <button
          onClick={() => setCount((count) => count + 1)}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          Count is {count}
        </button>
      </div>
    </div>
  );
}

export default App;`
      },
      {
        path: 'src/main.tsx',
        language: 'typescript',
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`
      },
      {
        path: 'src/index.css',
        language: 'css',
        content: `@tailwind base;
@tailwind components;
@tailwind utilities;`
      },
      {
        path: 'src/App.css',
        language: 'css',
        content: `/* Custom styles */`
      },
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
      },
      {
        path: 'package.json',
        language: 'json',
        content: JSON.stringify({
          name: 'react-app',
          private: true,
          version: '0.0.1',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'tsc && vite build',
            preview: 'vite preview'
          },
          dependencies: {
            react: '^18.2.0',
            'react-dom': '^18.2.0'
          },
          devDependencies: {
            '@types/react': '^18.2.0',
            '@types/react-dom': '^18.2.0',
            '@vitejs/plugin-react': '^4.0.0',
            autoprefixer: '^10.4.14',
            postcss: '^8.4.24',
            tailwindcss: '^3.3.2',
            typescript: '^5.0.0',
            vite: '^4.3.9'
          }
        }, null, 2)
      },
      {
        path: 'tailwind.config.js',
        language: 'javascript',
        content: `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};`
      },
      {
        path: 'tsconfig.json',
        language: 'json',
        content: JSON.stringify({
          compilerOptions: {
            target: 'ES2020',
            useDefineForClassFields: true,
            lib: ['ES2020', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            skipLibCheck: true,
            moduleResolution: 'bundler',
            allowImportingTsExtensions: true,
            resolveJsonModule: true,
            isolatedModules: true,
            noEmit: true,
            jsx: 'react-jsx',
            strict: true,
            noUnusedLocals: true,
            noUnusedParameters: true,
            noFallthroughCasesInSwitch: true
          },
          include: ['src'],
          references: [{ path: './tsconfig.node.json' }]
        }, null, 2)
      },
      {
        path: 'vite.config.ts',
        language: 'typescript',
        content: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});`
      }
    ]
  },
  {
    id: 'express-api',
    name: 'Express REST API',
    description: 'Production-ready Express.js REST API with TypeScript, validation, and error handling.',
    category: 'backend',
    icon: 'server',
    tags: ['Express', 'TypeScript', 'REST', 'API'],
    difficulty: 'beginner',
    estimatedTime: '5 min',
    files: [
      {
        path: 'src/index.ts',
        language: 'typescript',
        content: `import express from 'express';
import cors from 'cors';
import { router } from './routes';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', router);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`
      },
      {
        path: 'src/routes/index.ts',
        language: 'typescript',
        content: `import { Router } from 'express';

export const router = Router();

interface Item {
  id: number;
  name: string;
  createdAt: Date;
}

let items: Item[] = [
  { id: 1, name: 'First Item', createdAt: new Date() },
  { id: 2, name: 'Second Item', createdAt: new Date() }
];

router.get('/items', (req, res) => {
  res.json(items);
});

router.get('/items/:id', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});

router.post('/items', (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const newItem: Item = {
    id: items.length + 1,
    name,
    createdAt: new Date()
  };
  items.push(newItem);
  res.status(201).json(newItem);
});

router.delete('/items/:id', (req, res) => {
  const index = items.findIndex(i => i.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  items.splice(index, 1);
  res.status(204).send();
});`
      },
      {
        path: 'package.json',
        language: 'json',
        content: JSON.stringify({
          name: 'express-api',
          version: '1.0.0',
          type: 'module',
          scripts: {
            dev: 'tsx watch src/index.ts',
            build: 'tsc',
            start: 'node dist/index.js'
          },
          dependencies: {
            cors: '^2.8.5',
            express: '^4.18.2'
          },
          devDependencies: {
            '@types/cors': '^2.8.13',
            '@types/express': '^4.17.17',
            '@types/node': '^20.4.2',
            tsx: '^3.12.7',
            typescript: '^5.1.6'
          }
        }, null, 2)
      },
      {
        path: 'tsconfig.json',
        language: 'json',
        content: JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            outDir: './dist',
            rootDir: './src',
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            forceConsistentCasingInFileNames: true
          },
          include: ['src/**/*']
        }, null, 2)
      }
    ]
  },
  {
    id: 'fullstack-app',
    name: 'Full-Stack App',
    description: 'Complete full-stack application with React frontend, Express backend, and PostgreSQL database.',
    category: 'fullstack',
    icon: 'layers',
    tags: ['React', 'Express', 'PostgreSQL', 'TypeScript', 'Full-Stack'],
    difficulty: 'intermediate',
    estimatedTime: '15 min',
    files: [
      {
        path: 'client/src/App.tsx',
        language: 'typescript',
        content: `import { useState, useEffect } from 'react';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');

  useEffect(() => {
    fetch('/api/todos')
      .then(res => res.json())
      .then(setTodos);
  }, []);

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    const res = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTodo })
    });
    const todo = await res.json();
    setTodos([...todos, todo]);
    setNewTodo('');
  };

  const toggleTodo = async (id: number) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    await fetch(\`/api/todos/\${id}\`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed })
    });
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Todo App</h1>
        <div className="flex gap-2 mb-4">
          <input
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            placeholder="Add a todo..."
            className="flex-1 px-4 py-2 rounded-lg bg-slate-800 text-white border border-slate-700"
          />
          <button
            onClick={addTodo}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add
          </button>
        </div>
        <ul className="space-y-2">
          {todos.map(todo => (
            <li
              key={todo.id}
              onClick={() => toggleTodo(todo.id)}
              className={\`p-3 rounded-lg cursor-pointer transition-colors \${
                todo.completed
                  ? 'bg-green-900/30 text-green-400 line-through'
                  : 'bg-slate-800 text-white hover:bg-slate-700'
              }\`}
            >
              {todo.title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;`
      },
      {
        path: 'server/index.ts',
        language: 'typescript',
        content: `import express from 'express';

const app = express();
app.use(express.json());

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

let todos: Todo[] = [
  { id: 1, title: 'Learn TypeScript', completed: true },
  { id: 2, title: 'Build a full-stack app', completed: false }
];

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.post('/api/todos', (req, res) => {
  const { title } = req.body;
  const todo: Todo = {
    id: todos.length + 1,
    title,
    completed: false
  };
  todos.push(todo);
  res.status(201).json(todo);
});

app.patch('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: 'Not found' });
  Object.assign(todo, req.body);
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  todos = todos.filter(t => t.id !== parseInt(req.params.id));
  res.status(204).send();
});

app.listen(3001, () => console.log('Server running on port 3001'));`
      },
      {
        path: 'package.json',
        language: 'json',
        content: JSON.stringify({
          name: 'fullstack-app',
          version: '1.0.0',
          scripts: {
            dev: 'concurrently "npm run dev:server" "npm run dev:client"',
            'dev:server': 'tsx watch server/index.ts',
            'dev:client': 'cd client && npm run dev'
          },
          dependencies: {
            express: '^4.18.2'
          },
          devDependencies: {
            '@types/express': '^4.17.17',
            '@types/node': '^20.4.2',
            concurrently: '^8.2.0',
            tsx: '^3.12.7',
            typescript: '^5.1.6'
          }
        }, null, 2)
      }
    ]
  },
  {
    id: 'python-script',
    name: 'Python Script',
    description: 'Clean Python project with type hints and best practices for data processing or automation.',
    category: 'utility',
    icon: 'terminal',
    tags: ['Python', 'Scripting', 'Automation'],
    difficulty: 'beginner',
    estimatedTime: '3 min',
    files: [
      {
        path: 'main.py',
        language: 'python',
        content: `"""
Python Starter Script
A clean starting point for Python projects.
"""

from typing import List, Optional
from dataclasses import dataclass
from datetime import datetime


@dataclass
class Task:
    """Represents a task item."""
    id: int
    title: str
    completed: bool = False
    created_at: datetime = None

    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now()


class TaskManager:
    """Manages a collection of tasks."""
    
    def __init__(self):
        self.tasks: List[Task] = []
        self._next_id = 1

    def add_task(self, title: str) -> Task:
        """Add a new task."""
        task = Task(id=self._next_id, title=title)
        self.tasks.append(task)
        self._next_id += 1
        return task

    def complete_task(self, task_id: int) -> Optional[Task]:
        """Mark a task as completed."""
        for task in self.tasks:
            if task.id == task_id:
                task.completed = True
                return task
        return None

    def list_tasks(self, show_completed: bool = True) -> List[Task]:
        """List all tasks."""
        if show_completed:
            return self.tasks
        return [t for t in self.tasks if not t.completed]


def main():
    """Main entry point."""
    print("Task Manager - Python Starter")
    print("=" * 40)
    
    manager = TaskManager()
    
    manager.add_task("Learn Python basics")
    manager.add_task("Build a project")
    manager.add_task("Deploy to production")
    
    manager.complete_task(1)
    
    print("\\nAll Tasks:")
    for task in manager.list_tasks():
        status = "[x]" if task.completed else "[ ]"
        print(f"  {status} {task.title}")
    
    print("\\nPending Tasks:")
    for task in manager.list_tasks(show_completed=False):
        print(f"  [ ] {task.title}")


if __name__ == "__main__":
    main()
`
      },
      {
        path: 'requirements.txt',
        language: 'text',
        content: `# Add your dependencies here
# Example:
# requests>=2.28.0
# pandas>=1.5.0
`
      }
    ]
  },
  {
    id: 'ai-chatbot',
    name: 'AI Chatbot',
    description: 'Interactive chatbot powered by OpenAI GPT. Includes streaming responses and conversation history.',
    category: 'ai',
    icon: 'bot',
    tags: ['OpenAI', 'GPT', 'Chatbot', 'AI', 'TypeScript'],
    difficulty: 'intermediate',
    estimatedTime: '10 min',
    files: [
      {
        path: 'src/index.ts',
        language: 'typescript',
        content: `import OpenAI from 'openai';
import * as readline from 'readline';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const conversationHistory: Message[] = [
  {
    role: 'system',
    content: 'You are a helpful AI assistant. Be concise and friendly in your responses.'
  }
];

async function chat(userMessage: string): Promise<string> {
  conversationHistory.push({ role: 'user', content: userMessage });

  const stream = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: conversationHistory,
    stream: true
  });

  let response = '';
  process.stdout.write('Assistant: ');

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    process.stdout.write(content);
    response += content;
  }

  console.log('\\n');
  conversationHistory.push({ role: 'assistant', content: response });
  
  return response;
}

async function main() {
  console.log('AI Chatbot - Type "exit" to quit');
  console.log('=' .repeat(40));
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const askQuestion = () => {
    rl.question('You: ', async (input) => {
      if (input.toLowerCase() === 'exit') {
        console.log('Goodbye!');
        rl.close();
        return;
      }

      try {
        await chat(input);
      } catch (error) {
        console.error('Error:', error);
      }
      
      askQuestion();
    });
  };

  askQuestion();
}

main();`
      },
      {
        path: 'package.json',
        language: 'json',
        content: JSON.stringify({
          name: 'ai-chatbot',
          version: '1.0.0',
          type: 'module',
          scripts: {
            start: 'tsx src/index.ts',
            dev: 'tsx watch src/index.ts'
          },
          dependencies: {
            openai: '^4.20.0'
          },
          devDependencies: {
            '@types/node': '^20.4.2',
            tsx: '^3.12.7',
            typescript: '^5.1.6'
          }
        }, null, 2)
      },
      {
        path: '.env.example',
        language: 'text',
        content: `OPENAI_API_KEY=your_api_key_here`
      }
    ]
  },
  {
    id: 'data-dashboard',
    name: 'Data Dashboard',
    description: 'Interactive data visualization dashboard with charts, tables, and real-time updates using React and Recharts.',
    category: 'data',
    icon: 'chart',
    tags: ['React', 'Charts', 'Dashboard', 'Data Viz', 'TypeScript'],
    difficulty: 'intermediate',
    estimatedTime: '10 min',
    files: [
      {
        path: 'src/App.tsx',
        language: 'typescript',
        content: `import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const salesData = [
  { month: 'Jan', revenue: 4000, users: 2400 },
  { month: 'Feb', revenue: 3000, users: 1398 },
  { month: 'Mar', revenue: 5000, users: 9800 },
  { month: 'Apr', revenue: 4780, users: 3908 },
  { month: 'May', revenue: 5890, users: 4800 },
  { month: 'Jun', revenue: 6390, users: 3800 },
];

const MetricCard = ({ title, value, change }: { title: string; value: string; change: string }) => (
  <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
    <p className="text-slate-400 text-sm">{title}</p>
    <p className="text-3xl font-bold text-white mt-2">{value}</p>
    <p className={\`text-sm mt-2 \${change.startsWith('+') ? 'text-green-400' : 'text-red-400'}\`}>
      {change} from last month
    </p>
  </div>
);

function App() {
  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Analytics Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard title="Total Revenue" value="$28,060" change="+12.5%" />
          <MetricCard title="Active Users" value="24,104" change="+8.2%" />
          <MetricCard title="Conversion Rate" value="3.24%" change="-0.4%" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-4">Revenue Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                  labelStyle={{ color: '#f8fafc' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-4">User Growth</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                  labelStyle={{ color: '#f8fafc' }}
                />
                <Bar dataKey="users" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;`
      },
      {
        path: 'package.json',
        language: 'json',
        content: JSON.stringify({
          name: 'data-dashboard',
          private: true,
          version: '0.0.1',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'tsc && vite build',
            preview: 'vite preview'
          },
          dependencies: {
            react: '^18.2.0',
            'react-dom': '^18.2.0',
            recharts: '^2.7.2'
          },
          devDependencies: {
            '@types/react': '^18.2.0',
            '@types/react-dom': '^18.2.0',
            '@vitejs/plugin-react': '^4.0.0',
            autoprefixer: '^10.4.14',
            postcss: '^8.4.24',
            tailwindcss: '^3.3.2',
            typescript: '^5.0.0',
            vite: '^4.3.9'
          }
        }, null, 2)
      }
    ]
  },
  {
    id: 'landing-page',
    name: 'Landing Page',
    description: 'Beautiful marketing landing page with hero section, features, testimonials, and call-to-action.',
    category: 'frontend',
    icon: 'layout',
    tags: ['HTML', 'CSS', 'TailwindCSS', 'Marketing'],
    difficulty: 'beginner',
    estimatedTime: '5 min',
    files: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Product Landing Page</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-900 text-white">
  <nav class="fixed w-full bg-slate-900/80 backdrop-blur-lg border-b border-slate-800 z-50">
    <div class="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
      <div class="text-xl font-bold text-blue-500">ProductName</div>
      <div class="hidden md:flex gap-8">
        <a href="#features" class="text-slate-300 hover:text-white">Features</a>
        <a href="#pricing" class="text-slate-300 hover:text-white">Pricing</a>
        <a href="#contact" class="text-slate-300 hover:text-white">Contact</a>
      </div>
      <button class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg">Get Started</button>
    </div>
  </nav>

  <section class="pt-32 pb-20 px-4">
    <div class="max-w-4xl mx-auto text-center">
      <h1 class="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        Build Amazing Products Faster
      </h1>
      <p class="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
        The all-in-one platform that helps teams ship better products in half the time.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <button class="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-medium">
          Start Free Trial
        </button>
        <button class="border border-slate-600 hover:border-slate-500 px-8 py-3 rounded-lg font-medium">
          Watch Demo
        </button>
      </div>
    </div>
  </section>

  <section id="features" class="py-20 px-4 bg-slate-800/50">
    <div class="max-w-6xl mx-auto">
      <h2 class="text-3xl font-bold text-center mb-12">Why Choose Us</h2>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <div class="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <h3 class="text-xl font-semibold mb-2">Lightning Fast</h3>
          <p class="text-slate-400">Built for speed. Deploy in seconds, not hours.</p>
        </div>
        <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <div class="w-12 h-12 bg-green-600/20 rounded-lg flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h3 class="text-xl font-semibold mb-2">Reliable</h3>
          <p class="text-slate-400">99.9% uptime guarantee with 24/7 monitoring.</p>
        </div>
        <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <div class="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"/>
            </svg>
          </div>
          <h3 class="text-xl font-semibold mb-2">Flexible</h3>
          <p class="text-slate-400">Customize everything to match your workflow.</p>
        </div>
      </div>
    </div>
  </section>

  <footer class="py-8 px-4 border-t border-slate-800">
    <div class="max-w-6xl mx-auto text-center text-slate-400">
      <p>&copy; 2024 ProductName. All rights reserved.</p>
    </div>
  </footer>
</body>
</html>`
      },
      {
        path: 'styles.css',
        language: 'css',
        content: `/* Additional custom styles */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.float-animation {
  animation: float 3s ease-in-out infinite;
}`
      }
    ]
  },
  {
    id: 'cli-tool',
    name: 'CLI Tool',
    description: 'Command-line interface tool with argument parsing, colored output, and interactive prompts.',
    category: 'utility',
    icon: 'terminal-square',
    tags: ['Node.js', 'CLI', 'TypeScript', 'Automation'],
    difficulty: 'intermediate',
    estimatedTime: '10 min',
    files: [
      {
        path: 'src/index.ts',
        language: 'typescript',
        content: `#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';

const program = new Command();

program
  .name('my-cli')
  .description('A powerful CLI tool for awesome tasks')
  .version('1.0.0');

program
  .command('greet')
  .description('Greet a user')
  .argument('<name>', 'Name to greet')
  .option('-l, --loud', 'Make it loud')
  .action((name: string, options: { loud?: boolean }) => {
    const greeting = \`Hello, \${name}!\`;
    if (options.loud) {
      console.log(chalk.bold.green(greeting.toUpperCase()));
    } else {
      console.log(chalk.blue(greeting));
    }
  });

program
  .command('list')
  .description('List available commands')
  .action(() => {
    console.log(chalk.cyan('\\nAvailable Commands:'));
    console.log(chalk.white('  greet <name>  - Greet someone'));
    console.log(chalk.white('  list          - Show this list'));
    console.log(chalk.white('  info          - Show system info\\n'));
  });

program
  .command('info')
  .description('Show system information')
  .action(() => {
    console.log(chalk.cyan('\\nSystem Information:'));
    console.log(chalk.gray('  Node Version: ') + chalk.white(process.version));
    console.log(chalk.gray('  Platform:     ') + chalk.white(process.platform));
    console.log(chalk.gray('  Architecture: ') + chalk.white(process.arch));
    console.log(chalk.gray('  CWD:          ') + chalk.white(process.cwd()));
    console.log('');
  });

program.parse();`
      },
      {
        path: 'package.json',
        language: 'json',
        content: JSON.stringify({
          name: 'my-cli',
          version: '1.0.0',
          type: 'module',
          bin: {
            'my-cli': './dist/index.js'
          },
          scripts: {
            dev: 'tsx src/index.ts',
            build: 'tsc',
            start: 'node dist/index.js'
          },
          dependencies: {
            chalk: '^5.3.0',
            commander: '^11.0.0'
          },
          devDependencies: {
            '@types/node': '^20.4.2',
            tsx: '^3.12.7',
            typescript: '^5.1.6'
          }
        }, null, 2)
      },
      {
        path: 'tsconfig.json',
        language: 'json',
        content: JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            outDir: './dist',
            rootDir: './src',
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true
          },
          include: ['src/**/*']
        }, null, 2)
      }
    ]
  }
];

export const TEMPLATE_CATEGORIES = [
  { id: 'all', name: 'All Templates', icon: 'grid' },
  { id: 'frontend', name: 'Frontend', icon: 'layout' },
  { id: 'backend', name: 'Backend', icon: 'server' },
  { id: 'fullstack', name: 'Full-Stack', icon: 'layers' },
  { id: 'ai', name: 'AI & ML', icon: 'bot' },
  { id: 'data', name: 'Data & Analytics', icon: 'chart' },
  { id: 'utility', name: 'Utilities', icon: 'terminal' }
] as const;

export function getTemplateById(id: string): ProjectTemplate | undefined {
  return PROJECT_TEMPLATES.find(t => t.id === id);
}

export function getTemplatesByCategory(category: string): ProjectTemplate[] {
  if (category === 'all') return PROJECT_TEMPLATES;
  return PROJECT_TEMPLATES.filter(t => t.category === category);
}
