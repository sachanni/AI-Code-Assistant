# AI Code Assistant

An intelligent AI-powered code development assistant that takes natural language prompts and generates production-ready code across multiple programming languages.

## Features

- **Natural Language Prompts**: Describe what you want to build in plain English
- **Multi-language Support**: Python, JavaScript, TypeScript, React, Node.js, and more
- **Real-time Streaming**: Watch the AI think and generate code live
- **Monaco Editor**: VS Code-like editing experience in the browser
- **Architect Review**: Built-in code quality checks and best practice validation
- **Project Management**: Virtual file system with folder structure support
- **Import Existing Projects**: Read and analyze local folders or GitHub repos to continue working on existing codebases
- **Integrated Runtime**: Secure Secrets management and one-click database provisioning for instant testing

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, Monaco Editor
- **Backend**: Express.js, Bun runtime, Socket.IO
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Google Gemini API (primary), OpenAI GPT-4 (fallback)

## Getting Started

```bash
# Install dependencies
bun install

# Start development server
bun run dev
```

## Documentation

- [Technical Specification](./docs/TECHNICAL_SPEC.md)

## Project Structure

```
ai-code-assistant/
├── client/           # React frontend
├── server/           # Express backend
├── shared/           # Shared types
├── docs/             # Documentation
└── package.json
```

## License

MIT
