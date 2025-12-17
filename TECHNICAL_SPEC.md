# AI Code Assistant - Technical Specification

## Overview

This document outlines the technical roadmap for building a fully functional AI Code Assistant, similar to Replit Agent. The application transforms natural language prompts into production-ready code with a VS Code-like IDE interface.

## Current State

### What's Working
- UI Layout: File tree, Monaco editor, chat interface, terminal, architect review panel
- Project templates with category filtering
- Theme toggle (Light/Dark/System)
- Project export as ZIP
- AI code generation via Gemini (with OpenAI fallback)
- Basic authentication (email/password)
- WebSocket for real-time chat streaming

### What's Missing
- File selection opens files in editor (partially working)
- Auto-save to database
- AI-generated files syncing to database
- Create/delete/rename files from UI
- File tabs for multiple open files
- Dirty file indicators
- Smart code execution

---

## Phase 1: Core File System (MVP Critical)

### 1.1 File Selection & Opening
**Goal**: Click on a file in the tree → file opens in editor with content

**Current State**: 
- `selectFile(fileId)` updates `activeFileId` in Zustand
- `MonacoEditor` reads `activeFile.content` from store
- Files in tree have no content loaded from database

**Implementation**:
1. When project loads, fetch all files from `/api/project/:id/files`
2. Store file metadata AND content in Zustand
3. On file click, ensure content is available
4. Lazy-load large files on demand

**Files to Modify**:
- `client/src/lib/store.ts` - Add file content caching
- `client/src/components/files/FileTree.tsx` - Ensure click triggers load
- `client/src/hooks/use-project.ts` - Create hook for project data loading

### 1.2 Auto-Save to Database
**Goal**: Changes in editor automatically save to database

**Current State**:
- `updateFileContent()` only updates Zustand state
- No persistence to backend

**Implementation**:
1. Debounce editor changes (500ms delay)
2. Call `PUT /api/file/:id` with updated content
3. Show save indicator (saving/saved/error)
4. Handle offline gracefully

**Files to Modify**:
- `client/src/components/editor/MonacoEditor.tsx` - Add debounced save
- `client/src/lib/store.ts` - Add save status tracking
- `server/routes.ts` - Ensure PUT endpoint works

### 1.3 AI File Creation → Database Sync
**Goal**: When AI generates code, files are saved to database and appear in tree

**Current State**:
- AI generates files via WebSocket
- `addFileToTree()` adds to Zustand only
- Files not persisted to database

**Implementation**:
1. When AI creates a file, call `POST /api/file/:projectId`
2. Get back file ID from database
3. Add to Zustand tree with correct ID
4. Auto-select first created file

**Files to Modify**:
- `client/src/components/chat/ChatInterface.tsx` - Save files to DB
- `server/routes.ts` - Ensure file creation returns full object
- `client/src/lib/store.ts` - Handle async file addition

### 1.4 New File/Folder Creation Dialog
**Goal**: UI to create new files and folders

**Implementation**:
1. Add "New File" and "New Folder" buttons to FileTree header
2. Create dialog component for name input
3. Validate file names (no special chars, unique)
4. Save to database and update tree

**Files to Create**:
- `client/src/components/files/NewFileDialog.tsx`
- `client/src/components/files/NewFolderDialog.tsx`

**Files to Modify**:
- `client/src/components/files/FileTree.tsx` - Add action buttons

### 1.5 Delete File/Folder
**Goal**: Right-click or button to delete files

**Implementation**:
1. Add context menu or delete button
2. Confirm deletion dialog
3. Call `DELETE /api/file/:id`
4. Remove from Zustand tree
5. If deleted file was active, clear editor

**Files to Modify**:
- `client/src/components/files/FileTree.tsx` - Add delete action
- `client/src/lib/store.ts` - Add `removeFile()` function

---

## Phase 2: Editor Experience

### 2.1 File Tabs
**Goal**: Open multiple files, switch between tabs

**Implementation**:
1. Track `openFiles: string[]` in store
2. Render tab bar above editor
3. Click tab to switch active file
4. Close button on each tab
5. Limit to 10 open tabs

**Files to Modify**:
- `client/src/lib/store.ts` - Add `openFiles`, `openFile()`, `closeFile()`
- `client/src/components/editor/MonacoEditor.tsx` - Add tab bar
- Create `client/src/components/editor/EditorTabs.tsx`

### 2.2 Dirty File Indicator
**Goal**: Show dot/asterisk on unsaved files

**Implementation**:
1. Track `dirtyFiles: Set<string>` in store
2. Mark dirty on edit
3. Clear dirty on save
4. Show indicator in tab and tree

### 2.3 Language-Aware Configuration
**Goal**: Proper syntax highlighting per file type

**Implementation**:
1. Map file extensions to Monaco languages
2. Configure Monaco with appropriate settings
3. Add language icon in file tree

---

## Phase 3: AI Integration Flow

### 3.1 Real-time File Sync
**Goal**: AI creates files → instant tree update → auto-open

**Implementation**:
1. WebSocket receives `file:created` event
2. Immediately add to tree
3. Auto-open first file in editor
4. Show creation animation

### 3.2 Progress Indicators
**Goal**: Clear feedback during AI generation

**Implementation**:
1. "Thinking..." indicator
2. File creation progress
3. "Done" confirmation
4. Error states with retry

### 3.3 Streaming File Content
**Goal**: Show file content appearing in real-time

**Implementation**:
1. Stream file content chunks
2. Update editor as content arrives
3. Lock file during streaming

---

## Phase 4: Code Execution

### 4.1 Smart Run Detection
**Goal**: Run button works without file selection

**Implementation**:
1. If file selected, run that file
2. If no file, look for main.py, index.js, etc.
3. Detect project type and run appropriate command
4. Show helpful message if no runnable file

### 4.2 Dependency Installation
**Goal**: Auto-install packages before running

**Implementation**:
1. Parse import statements
2. Check for package.json/requirements.txt
3. Run npm install / pip install
4. Cache installed packages

### 4.3 Enhanced Terminal
**Goal**: Better terminal experience

**Implementation**:
1. ANSI color support
2. Clear button
3. Copy output
4. Scroll to bottom on new output

---

## Phase 5: Project Management

### 5.1 Project Switcher
**Goal**: Easy project navigation

**Implementation**:
1. Dropdown in header showing projects
2. Recent projects list
3. Quick project search
4. New project button

### 5.2 Session History
**Goal**: Continue conversations

**Implementation**:
1. List chat sessions per project
2. Switch between sessions
3. Delete old sessions
4. Export session

---

## Database Schema Reference

```sql
-- projects table
id, userId, name, description, language, createdAt, updatedAt

-- files table  
id, projectId, path, content, language, createdAt, updatedAt

-- chatSessions table
id, projectId, createdAt

-- chatMessages table
id, sessionId, role, content, createdAt
```

---

## API Endpoints Reference

### Files
- `GET /api/project/:projectId/files` - List all files
- `GET /api/file/:projectId/:path` - Get file by path
- `POST /api/file/:projectId` - Create file
- `PUT /api/file/:id` - Update file
- `DELETE /api/file/:id` - Delete file

### Projects
- `GET /api/projects` - List user projects
- `POST /api/project` - Create project
- `PUT /api/project/:id` - Update project
- `DELETE /api/project/:id` - Delete project
- `GET /api/project/:id/export` - Export as ZIP

### Chat
- `WebSocket /ws` - Real-time chat
- `GET /api/chat/sessions/:projectId` - List sessions
- `GET /api/chat/history/:sessionId` - Get messages

---

## Implementation Priority

1. **Week 1**: Phase 1.1-1.3 (File system basics)
2. **Week 2**: Phase 1.4-1.5 + Phase 2.1-2.2 (File operations + tabs)
3. **Week 3**: Phase 3 (AI integration)
4. **Week 4**: Phase 4-5 (Execution + project management)

---

## Technical Decisions

### State Management
- **Zustand** for client-side state (fast, simple)
- **TanStack Query** for server state (caching, refetching)
- **Hybrid approach**: Files cached in Zustand, synced to DB

### Real-time Updates
- **WebSocket** for chat and file creation
- **Polling fallback** for connection issues
- **Optimistic updates** for better UX

### Performance
- **Virtualization** for 50+ messages
- **Lazy loading** for large files (>100KB)
- **Debounced saves** (500ms)

---

## Success Metrics

1. File click → editor opens in <100ms
2. Auto-save completes in <500ms
3. AI file creation → visible in <200ms
4. Code execution starts in <1s
5. No data loss on refresh
