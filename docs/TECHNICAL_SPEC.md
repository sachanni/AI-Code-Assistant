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

## Implementation Status

### Phase 1: MVP (Foundation) - COMPLETED
- [x] Project setup and configuration
- [x] Basic UI layout with chat panel
- [x] AI integration (Google Gemini API)
- [x] Streaming responses
- [x] Monaco Editor integration
- [x] File display and download
- [x] Session management

### Phase 2: Enhanced Features - COMPLETED
- [x] Virtual file system (database-backed file storage)
- [x] Architect review system (AI-powered code analysis with scoring)
- [x] Conversation history persistence (PostgreSQL storage)
- [x] Code execution (Python/Node.js/TypeScript/Bash)
  - Real-time streaming output via WebSocket
  - Terminal UI with Run/Stop controls
  - 30-second timeout for runaway processes
  - Sandboxed execution with child_process.spawn()
- [x] User authentication (custom email/password with bcrypt)
  - Secure password hashing (bcrypt with 10 salt rounds)
  - Server-side validation (email format, password length)
  - Session management with PostgreSQL storage
  - Login/Register UI pages

### Phase 3: Advanced Features - IN PROGRESS
- [x] Project templates (starter templates for common project types)
  - 6 curated templates: React App, Express API, Python Script, Full-Stack App, Landing Page, Chrome Extension
  - Template gallery UI with category filtering
  - One-click project creation from templates
- [x] Professional chat interface
  - File creation cards with progress indicators (spinner → checkmark)
  - WCAG-compliant accessibility (ARIA labels, roles, aria-live regions)
  - Memoized components for performance (FileCard, TextBlock, MessageContent)
  - Enhanced markdown parser (bold, italic, code, lists with valid HTML)
  - XSS protection with HTML entity escaping
- [ ] Existing project import (GitHub/local folder upload)
- [ ] Multiple AI model support (OpenAI fallback)
- [ ] Collaborative features (share projects via link)
- [ ] Custom themes (light/dark mode toggle)
- [ ] Export/import projects (download as ZIP)
- [ ] Performance optimization

### Phase 4: Template System Enhancements - PLANNED
- [ ] Community templates (users can publish their own templates)
  - Allow users to mark projects as "template"
  - Public template gallery with user-submitted templates
  - Template approval/moderation system
- [ ] Template search (find templates by name/technology)
  - Full-text search across template names, descriptions, and tags
  - Filter by language, framework, or difficulty level
- [ ] Featured/Popular sections
  - Curated "Staff Picks" section for high-quality templates
  - "Most Used" section based on usage statistics
  - "New" section for recently added templates
- [ ] Template ratings and usage stats
  - 5-star rating system with user reviews
  - Display fork/usage count per template
  - "Trending" algorithm based on recent activity

---

## Next Priority Tasks

### Priority 1: Project Templates (High Impact) - COMPLETED
**Status**: Implemented with 6 curated templates
**What was built**:
- Template library with React App, Express API, Full-Stack App, Python Script, Landing Page, Chrome Extension
- Template gallery UI with category filtering (Frontend, Backend, Full-Stack, AI & ML, Utilities)
- One-click "Use This Template" to create projects with pre-configured files
- Templates button always accessible in chat header

### Priority 2: GitHub Import (High Value)
**Why**: Users want to continue development on existing projects, not just start new ones.
**Scope**:
- Implement GitHub repository cloning via API
- Parse project structure and dependencies
- Allow AI to understand existing codebase context
**Estimated effort**: 2-3 days

### Priority 3: Project Export (ZIP Download)
**Why**: Users need to take their generated code outside the platform.
**Scope**:
- Bundle all project files into a ZIP archive
- Include dependency files (package.json, requirements.txt)
- Add download button in file explorer
**Estimated effort**: 1 day

### Priority 4: Light/Dark Theme Toggle
**Why**: Accessibility and user preference.
**Scope**:
- Implement theme toggle in header
- Persist preference in localStorage or user settings
- Apply theme to Monaco Editor as well
**Estimated effort**: 0.5 days

### Priority 5: OpenAI Fallback
**Why**: Reliability - if Gemini API is down, fall back to OpenAI.
**Scope**:
- Add OpenAI integration alongside Gemini
- Implement automatic fallback on API errors
- Allow users to choose preferred model in settings
**Estimated effort**: 1 day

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
│                     SERVER (Express + Node.js)                   │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ API Routes   │  │ WebSocket    │  │ Session Manager      │   │
│  │ Handler      │  │ Handler      │  │ (express-session)    │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ AI Service   │  │ Code Runner  │  │ Auth Service         │   │
│  │ (Gemini)     │  │ (Sandbox)    │  │ (bcrypt + sessions)  │   │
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
| Real-time | Native WebSocket | Reliable real-time communication |
| UI Components | Radix UI + shadcn/ui | Accessible, customizable |

#### Backend
| Component | Technology | Justification |
|-----------|------------|---------------|
| Runtime | Node.js | TypeScript native with tsx |
| Framework | Express.js | Mature, well-documented |
| WebSocket | Native ws library | Lightweight, performant |
| Database | PostgreSQL + Drizzle | Type-safe, robust ORM |
| AI Primary | Google Gemini API | Cost-effective, capable |
| AI Secondary | OpenAI GPT-4 | Fallback, code expertise |
| Validation | Zod | Runtime type validation |
| Auth | bcrypt + express-session | Secure password hashing |

#### Infrastructure
| Component | Technology | Justification |
|-----------|------------|---------------|
| Hosting | Replit | Integrated environment |
| Database | Neon (via Replit) | Serverless PostgreSQL |
| Secrets | Replit Secrets | Secure key management |

---

## Database Schema

### Core Tables

```typescript
// Users table
users: {
  id: uuid PRIMARY KEY,
  email: varchar(255) UNIQUE,
  password: varchar(255), // bcrypt hashed
  firstName: varchar(100),
  lastName: varchar(100),
  username: varchar(100),
  profileImageUrl: varchar(500),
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

## API Design

### REST Endpoints

#### Authentication
```
POST   /api/auth/register       - Register new user
POST   /api/auth/login          - Login with email/password
POST   /api/auth/logout         - Logout and destroy session
GET    /api/auth/user           - Get current authenticated user
```

#### Chat & Generation
```
POST   /api/chat/message          - Send prompt, receive streamed response
GET    /api/chat/history/:sessionId - Get conversation history
DELETE /api/chat/session/:sessionId - Clear session
```

#### Project Management
```
GET    /api/projects              - List all projects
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

### WebSocket Events

#### Client → Server
```typescript
interface ClientEvents {
  'chat:message': { sessionId: string; prompt: string; context?: string };
  'chat:cancel': { sessionId: string };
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
}
```

---

## Security Considerations

### Authentication Security
- Password hashing with bcrypt (10 salt rounds)
- Server-side validation (email format, password length >= 6)
- Session-based authentication with secure cookies
- PostgreSQL-backed session storage (connect-pg-simple)

### API Security
- Rate limiting on all endpoints (recommended)
- Input sanitization and validation
- Protected routes require authentication

### Code Execution Security
- Sandboxed execution with child_process.spawn()
- 30-second timeout for runaway processes
- Resource limits per execution
- File system restrictions

### Data Security
- Encrypted database connections
- Secrets management via Replit
- No sensitive data logging
- HTTPS only

---

---

## Chat Interface Architecture

### Message Rendering System
The chat interface uses a sophisticated message parsing and rendering system:

```
┌─────────────────────────────────────────────────────────────────┐
│                    MessageContent Component                      │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ parseMessage │  │ TextBlock    │  │ FileCard             │   │
│  │ Content()    │  │ (memoized)   │  │ (memoized)           │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│         │                  │                    │               │
│         ▼                  ▼                    ▼               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Text Blocks  │  │ formatMark   │  │ Progress indicators  │   │
│  │ File Blocks  │  │ down()       │  │ Language colors      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Accessibility Features
| Feature | Implementation | WCAG Compliance |
|---------|---------------|-----------------|
| Screen Reader Support | aria-live regions, role="status" | Level AA |
| File Progress | Announced via aria-label on FileCard | Level A |
| Error Alerts | role="alert" with aria-live="assertive" | Level A |
| Connection Status | Live region announces state changes | Level A |
| Icon Buttons | aria-label on all icon-only buttons | Level A |
| Chat Log | role="log" on message container | Level A |

### Performance Optimizations
| Component | Optimization | Benefit |
|-----------|-------------|---------|
| MessageContent | React.memo() wrapper | Prevents re-render on parent updates |
| TextBlock | useMemo for formatted HTML | Caches parsed markdown |
| FileCard | React.memo() wrapper | Prevents re-render during streaming |
| Block parsing | useMemo on content change | Only re-parses when content changes |

---

*Last Updated: December 2024*
*Author: AI Code Assistant Team*
