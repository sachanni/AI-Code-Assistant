# AI Code Assistant

## Overview

This is an AI-powered code development assistant that transforms natural language prompts into production-ready code. The application features a VS Code-like IDE interface with real-time AI code generation, an integrated file system, and an "Architect Review" system for code quality analysis.

The core functionality allows users to describe what they want to build in plain English, and the AI generates complete, runnable code organized into appropriate files. The system supports multiple programming languages including TypeScript, JavaScript, Python, and React.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with custom plugins for Replit integration
- **Styling**: TailwindCSS with shadcn/ui component library (New York style)
- **State Management**: Zustand for global state, TanStack Query for server state
- **Routing**: Wouter (lightweight React router)
- **Code Editor**: Monaco Editor (VS Code's editor component)
- **Real-time Communication**: Native WebSocket for chat streaming

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Pattern**: REST endpoints for CRUD, WebSocket for real-time chat
- **Development**: tsx for TypeScript execution
- **Production Build**: esbuild bundles server, Vite bundles client

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` contains all database tables
- **Tables**: users, projects, files, chatSessions, chatMessages, architectReviews

### AI Integration
- **Primary Provider**: Google Gemini API via `@google/genai`
- **Configuration**: Uses environment variables `AI_INTEGRATIONS_GEMINI_API_KEY` and optional `AI_INTEGRATIONS_GEMINI_BASE_URL`
- **Features**: Streaming responses, code generation with file organization, architect review analysis

### Key Design Patterns
- **Monorepo Structure**: Client, server, and shared code in one repository
- **Path Aliases**: `@/` for client source, `@shared/` for shared modules
- **Storage Interface**: `IStorage` abstraction in `server/storage.ts` for data access
- **Component Architecture**: Feature-based folders (chat, editor, files, architect, settings)

## External Dependencies

### Database
- PostgreSQL database (connection via `DATABASE_URL` environment variable)
- Session storage uses `connect-pg-simple` for persistent sessions

### AI Services
- Google Gemini API for code generation and analysis
- Requires `AI_INTEGRATIONS_GEMINI_API_KEY` environment variable

### Third-Party Libraries
- **UI Components**: Radix UI primitives, shadcn/ui, Framer Motion for animations
- **Editor**: Monaco Editor via `@monaco-editor/react`
- **Forms**: React Hook Form with Zod validation
- **Utilities**: date-fns, clsx, class-variance-authority

### Replit-Specific Integrations
- `@replit/vite-plugin-runtime-error-modal` for error display
- `@replit/vite-plugin-cartographer` for development tooling
- `@replit/vite-plugin-dev-banner` for development indicators
- Custom `vite-plugin-meta-images` for OpenGraph image handling