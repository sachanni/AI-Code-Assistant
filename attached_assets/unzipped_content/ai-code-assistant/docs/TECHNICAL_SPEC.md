# AI Code Assistant - Technical Specification

## Project Overview

### Vision
Build an intelligent AI-powered code development assistant that takes natural language prompts from users and generates production-ready code across multiple programming languages. The platform will communicate progress in real-time, explain its decisions, and consult with an architectural review system for quality assurance.

### Key Differentiators
- **Conversational Development**: Users describe what they want in plain English
- **Multi-language Support**: Python, JavaScript, TypeScript, HTML/CSS, React, Node.js, and more
- **Real-time Streaming**: Watch the AI "think" and generate code live
- **Architectural Review**: Built-in code quality checks and best practice validation
- **Project Intelligence**: AI understands project context and maintains consistency

---

## Core Features

### Phase 1: MVP (Foundation)

#### 1. Prompt Interface
- Clean chat-like interface for user prompts
- Support for multi-turn conversations
- Context preservation across messages
- Code snippet input support

#### 2. AI Code Generation
- Integration with Google Gemini API (primary)
- Fallback to OpenAI GPT-4 (secondary)
- Streaming responses for real-time display
- Multi-file code generation
- Smart language detection

#### 3. Code Display & Editor
- Monaco Editor integration (VS Code-like experience)
- Syntax highlighting for 20+ languages
- Line numbers and code folding
- Copy to clipboard functionality
- Download as file/project

#### 4. Real-time Progress Communication
- WebSocket-based streaming
- "Thinking" indicators
- Step-by-step progress updates
- Explanation of AI decisions

#### 5. Project File Management
- Virtual file system
- Create/edit/delete files
- Folder structure support
- Project templates
- **Existing Project Import**: Import local projects or GitHub repositories

#### 6. Existing Project Integration (New)
- **Import Capabilities**:
    - Upload/Read local folder structures
    - Clone public/private GitHub repositories
    - Parse `package.json` / `requirements.txt` for context
- **Contextual Understanding**:
    - AI analyzes imported code to understand architectural patterns
    - Preserves existing coding styles and conventions
- **Seamless Continuation**:
    - Resume development on established codebases without setup friction

#### 7. Multi-Language Runtime Support (New)
- **Architecture**:
    - Integration with Nix package manager for reproducible environments (similar to Replit's `replit.nix`).
    - Dynamic container provisioning for different language runtimes.
- **Supported Languages**:
    - **Tier 1 (Full Support)**: Python, Node.js (JavaScript/TypeScript), HTML/CSS.
    - **Tier 2 (Planned)**: Go, Rust, C++, Java.
- **Configuration**:
    - `replit.nix` (or equivalent) configuration file generation by AI.
    - Auto-detection of language requirements from project files.

### Phase 2: Enhanced Features

#### 6. Architectural Review System
- Automated code quality analysis
- Best practices validation
- Security vulnerability detection
- Performance suggestions
- Design pattern recommendations

#### 7. Multi-language Execution
- **Nix-based Environments**: Use Nix for dependency management and reproducible builds.
- **Language Modules**:
    - **Python**: `python3`, `pip`, `virtualenv`.
    - **Node.js**: `node`, `npm`, `yarn`, `bun`.
    - **System**: `bash`, `curl`, `git`.
- **Dynamic Configuration**: AI generates `replit.nix` based on project needs.
- **Sandboxed Execution**: Secure containerized runtimes for executing user code.
- **Terminal Output**: Real-time streaming of stdout/stderr to the frontend.

#### 8. Conversation History
- Save and resume sessions
- Project versioning
- Export conversation logs

#### 9. Integrated Runtime Resources (New)
- **Secrets Management**:
    - Secure, encrypted storage for API keys and environment variables (AES-256).
    - Runtime injection into `process.env` / `os.environ`.
    - No physical `.env` files to prevent accidental commits.
- **Managed Databases**:
    - One-click provisioning of serverless PostgreSQL (via Neon or similar).
    - Automatic connection string injection (`DATABASE_URL`) into Secrets.
    - Built-in visual database explorer and SQL query runner.
- **Instant Environments**:
    - "Click-to-Run" containerization.
    - Automatic port forwarding for web preview.
    - Hot module reloading (HMR) support.

### Phase 3: Advanced Features

#### 9. Collaborative Features
- Share projects via link
- Real-time collaboration
- Comments and annotations

#### 10. Custom AI Models
- Fine-tuned models for specific languages
- User preference learning
- Code style adaptation

## Use Cases: Existing Project Integration

### 1. Modernizing Legacy Code
**Scenario**: A developer has an old Express.js application and wants to migrate it to TypeScript.
**Workflow**:
1. User clicks "Import Project" and selects their local folder.
2. AI scans the file structure and reads `package.json`.
3. User prompts: "Convert the user routes to TypeScript."
4. AI generates the `.ts` versions, respecting the existing folder structure.

### 2. Feature Addition to Active Repo
**Scenario**: A team is working on a React dashboard and needs a new "Analytics" page.
**Workflow**:
1. User imports the GitHub repository URL.
2. AI analyzes `tailwind.config.js` and `components/ui` folder to understand the design system.
3. User prompts: "Create an Analytics page with a line chart using our existing theme."
4. AI uses existing components to build the new page, ensuring consistency.

### 3. Debugging Complex Issues
**Scenario**: A project has a bug in the authentication flow that spans multiple files.
**Workflow**:
1. User imports the project.
2. User provides the error log in the chat.
3. AI traces the execution flow across the imported files (`auth.ts`, `login.tsx`, `api/user.ts`) to identify the root cause.
4. AI proposes a fix that touches multiple files simultaneously.

---

## Technical Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React + Vite)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Chat Panel   │  │ Code Editor  │  │ File Explorer        │   │
│  │ (Prompts)    │  │ (Monaco)     │  │ (Virtual FS)         │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Progress Bar │  │ Terminal     │  │ Preview Panel        │   │
│  │ (Real-time)  │  │ (Output)     │  │ (HTML/CSS)           │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ WebSocket + REST API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVER (Express + Bun)                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ API Routes   │  │ WebSocket    │  │ Session Manager      │   │
│  │ Handler      │  │ Handler      │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ AI Service   │  │ Code Runner  │  │ File Service         │   │
│  │ (Gemini/GPT) │  │ (Sandbox)    │  │ (Virtual FS)         │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Architect Review Service                     │   │
│  │  (Code Analysis, Best Practices, Security Checks)        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                           │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Google       │  │ OpenAI       │  │ PostgreSQL           │   │
│  │ Gemini API   │  │ GPT-4 API    │  │ Database             │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Tech Stack

#### Frontend
| Component | Technology | Justification |
|-----------|------------|---------------|
| Framework | React 18 + TypeScript | Industry standard, rich ecosystem |
| Build Tool | Vite | Fast HMR, optimized builds |
| Styling | TailwindCSS | Utility-first, rapid development |
| Code Editor | Monaco Editor | VS Code experience in browser |
| State Management | Zustand | Lightweight, simple API |
| Real-time | Socket.IO Client | Reliable WebSocket handling |
| UI Components | Radix UI + shadcn/ui | Accessible, customizable |

#### Backend
| Component | Technology | Justification |
|-----------|------------|---------------|
| Runtime | Bun | Fast, TypeScript native |
| Framework | Express.js | Mature, well-documented |
| WebSocket | Socket.IO | Reliable real-time communication |
| Database | PostgreSQL + Drizzle | Type-safe, robust ORM |
| AI Primary | Google Gemini API | Cost-effective, capable |
| AI Secondary | OpenAI GPT-4 | Fallback, code expertise |
| Validation | Zod | Runtime type validation |

#### Infrastructure
| Component | Technology | Justification |
|-----------|------------|---------------|
| Hosting | Replit | Integrated environment |
| Database | Neon (via Replit) | Serverless PostgreSQL |
| Secrets | Replit Secrets | Secure key management |

---

## API Design

### REST Endpoints

#### Chat & Generation
```
POST   /api/chat/message          - Send prompt, receive streamed response
GET    /api/chat/history/:sessionId - Get conversation history
DELETE /api/chat/session/:sessionId - Clear session
```

#### Project Management
```
GET    /api/project/:id           - Get project details
POST   /api/project               - Create new project
PUT    /api/project/:id           - Update project
DELETE /api/project/:id           - Delete project
GET    /api/project/:id/files     - List project files
```

#### File Operations
```
GET    /api/file/:projectId/:path - Get file content
POST   /api/file/:projectId       - Create file
PUT    /api/file/:projectId/:path - Update file
DELETE /api/file/:projectId/:path - Delete file
```

#### Code Execution (Phase 2)
```
POST   /api/execute               - Execute code in sandbox
GET    /api/execute/:jobId/status - Get execution status
GET    /api/execute/:jobId/output - Get execution output
```

### WebSocket Events

#### Client → Server
```typescript
interface ClientEvents {
  'chat:message': { sessionId: string; prompt: string; context?: string };
  'chat:cancel': { sessionId: string };
  'project:subscribe': { projectId: string };
  'file:change': { projectId: string; path: string; content: string };
  'execute:start': { jobId: string; language: string; code: string; timeout?: number };
  'execute:stop': { jobId: string };
}
```

#### Server → Client
```typescript
interface ServerEvents {
  'chat:thinking': { sessionId: string; step: string };
  'chat:stream': { sessionId: string; chunk: string; type: 'text' | 'code' };
  'chat:complete': { sessionId: string; files?: FileChange[] };
  'chat:error': { sessionId: string; error: string };
  'architect:review': { sessionId: string; feedback: ArchitectFeedback };
  'execute:started': { jobId: string };
  'execute:output': { jobId: string; stream: 'stdout' | 'stderr'; data: string };
  'execute:complete': { jobId: string; exitCode: number; duration: number };
  'execute:error': { jobId: string; error: string };
  'execute:timeout': { jobId: string; error: string };
  'execute:stopped': { jobId: string };
}
```

---

## Database Schema

### Core Tables

```typescript
// Users table
users: {
  id: uuid PRIMARY KEY,
  email: varchar(255) UNIQUE,
  name: varchar(100),
  created_at: timestamp,
  updated_at: timestamp
}

// Projects table
projects: {
  id: uuid PRIMARY KEY,
  user_id: uuid REFERENCES users(id),
  name: varchar(255),
  description: text,
  language: varchar(50),
  created_at: timestamp,
  updated_at: timestamp
}

// Files table (virtual file system)
files: {
  id: uuid PRIMARY KEY,
  project_id: uuid REFERENCES projects(id),
  path: varchar(500),
  content: text,
  language: varchar(50),
  created_at: timestamp,
  updated_at: timestamp
}

// Chat sessions table
chat_sessions: {
  id: uuid PRIMARY KEY,
  project_id: uuid REFERENCES projects(id),
  created_at: timestamp
}

// Chat messages table
chat_messages: {
  id: uuid PRIMARY KEY,
  session_id: uuid REFERENCES chat_sessions(id),
  role: enum('user', 'assistant', 'system'),
  content: text,
  metadata: jsonb,
  created_at: timestamp
}

// Architect reviews table
architect_reviews: {
  id: uuid PRIMARY KEY,
  message_id: uuid REFERENCES chat_messages(id),
  score: integer,
  feedback: jsonb,
  suggestions: jsonb,
  created_at: timestamp
}
```

---

## UI/UX Design

### Layout Structure

```
┌────────────────────────────────────────────────────────────────────┐
│  Logo    Project Name                          User Menu   Theme   │
├────────────┬───────────────────────────────────┬───────────────────┤
│            │                                   │                   │
│   File     │         Code Editor               │    Chat Panel     │
│ Explorer   │         (Monaco)                  │                   │
│            │                                   │  ┌─────────────┐  │
│ ├─ src/    │  ┌──────────────────────────┐    │  │ AI Message  │  │
│ │  ├─ app  │  │ // Generated code here   │    │  │ with code   │  │
│ │  └─ lib  │  │                          │    │  └─────────────┘  │
│ └─ public  │  │                          │    │                   │
│            │  └──────────────────────────┘    │  ┌─────────────┐  │
│            │                                   │  │ User prompt │  │
│            ├───────────────────────────────────┤  └─────────────┘  │
│            │         Terminal / Preview        │                   │
│            │                                   │  [Type message..] │
└────────────┴───────────────────────────────────┴───────────────────┘
```

### Key UI Components

1. **Chat Panel**
   - Message bubbles with role indicators
   - Code blocks with syntax highlighting
   - Streaming text animation
   - "AI is thinking..." indicator
   - Architect review badges

2. **Code Editor**
   - Monaco Editor with full VS Code features
   - Tab support for multiple files
   - Diff view for changes
   - Minimap navigation

3. **File Explorer**
   - Tree view with icons
   - Right-click context menu
   - Drag and drop support
   - New file/folder buttons

4. **Terminal Panel**
   - Code execution output
   - Error messages with formatting
   - Clear and copy buttons

5. **Progress Indicators**
   - Step-by-step progress bar
   - Current action description
   - Estimated time remaining

### Color Scheme

```css
/* Dark Theme (Default) */
--background: #0d1117;
--foreground: #c9d1d9;
--primary: #58a6ff;
--secondary: #238636;
--accent: #f78166;
--muted: #161b22;
--border: #30363d;

/* Light Theme */
--background: #ffffff;
--foreground: #24292f;
--primary: #0969da;
--secondary: #1a7f37;
--accent: #cf222e;
--muted: #f6f8fa;
--border: #d0d7de;
```

---

## AI Integration

### Prompt Engineering

#### System Prompt Template
```
You are an expert software developer AI assistant. Your role is to:

1. Understand user requirements from natural language descriptions
2. Generate clean, production-ready code
3. Follow best practices and design patterns
4. Explain your implementation decisions
5. Create well-structured project files

Guidelines:
- Write TypeScript by default unless specified otherwise
- Use modern syntax and features
- Include proper error handling
- Add helpful comments for complex logic
- Follow the project's existing code style when context is provided

When generating code:
- Start with a brief explanation of your approach
- Generate complete, runnable code
- Organize code into appropriate files
- Include any necessary dependencies

Current project context:
{project_context}

Files in project:
{file_list}
```

#### Streaming Response Format
```typescript
interface StreamChunk {
  type: 'thinking' | 'explanation' | 'code' | 'file';
  content: string;
  metadata?: {
    language?: string;
    filename?: string;
    step?: number;
    totalSteps?: number;
  };
}
```

### Architect Review System

The Architect is a separate AI call that reviews generated code:

```typescript
interface ArchitectReview {
  overallScore: number; // 1-10
  categories: {
    codeQuality: { score: number; feedback: string };
    bestPractices: { score: number; feedback: string };
    security: { score: number; feedback: string };
    performance: { score: number; feedback: string };
    maintainability: { score: number; feedback: string };
  };
  suggestions: string[];
  criticalIssues: string[];
  approved: boolean;
}
```

---

## Security Considerations

### API Security
- Rate limiting on all endpoints
- JWT authentication for user sessions
- API key validation for AI services
- Input sanitization and validation

### Code Execution Security (Phase 2)
- Sandboxed execution environment
- Resource limits (CPU, memory, time)
- Network isolation
- File system restrictions

### Data Security
- Encrypted database connections
- Secrets management via Replit
- No sensitive data logging
- HTTPS only

---

## Implementation Phases

### Phase 1: MVP (2-3 weeks) ✅ COMPLETED
- [x] Project setup and configuration
- [x] Basic UI layout with chat panel
- [x] AI integration (Gemini API)
- [x] Streaming responses
- [x] Monaco Editor integration
- [x] File display and download
- [x] Session management

### Phase 2: Enhanced (2-3 weeks) - MOSTLY COMPLETED
- [x] Virtual file system (database-backed file storage)
- [x] Architect review system (AI-powered code analysis with scoring)
- [x] Conversation history persistence (PostgreSQL storage)
- [x] Code execution (Python/Node.js/TypeScript/Bash)
  - Real-time streaming output via WebSocket
  - Terminal UI with Run/Stop controls
  - 30-second timeout for runaway processes
  - Sandboxed execution with child_process.spawn()
- [ ] Project templates
- [ ] User authentication

### Phase 3: Advanced (3-4 weeks) - NOT STARTED
- [ ] Multiple AI model support
- [ ] Collaborative features
- [ ] Advanced code analysis
- [ ] Custom themes
- [ ] Export/import projects
- [ ] Performance optimization

---

## Success Metrics

### Technical KPIs
- Response latency < 2s for initial stream
- 99.9% uptime
- < 5% error rate on AI calls
- Page load < 3s

### User Experience KPIs
- Code generation accuracy > 90%
- User satisfaction score > 4/5
- Session completion rate > 70%
- Return user rate > 40%

---

## Appendix

### File Structure
```
ai-code-assistant/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   ├── editor/
│   │   │   ├── file-explorer/
│   │   │   └── ui/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── stores/
│   │   └── types/
│   └── index.html
├── server/
│   ├── routes/
│   ├── services/
│   ├── middleware/
│   └── index.ts
├── shared/
│   └── types/
├── docs/
│   └── TECHNICAL_SPEC.md
└── package.json
```

### Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "express": "^4.18.0",
    "socket.io": "^4.6.0",
    "@google/generative-ai": "latest",
    "@monaco-editor/react": "^4.6.0",
    "drizzle-orm": "^0.29.0",
    "zod": "^3.22.0",
    "zustand": "^4.4.0"
  }
}
```

---

*Document Version: 1.0*
*Created: December 2024*
*Author: AI Code Assistant Team*
