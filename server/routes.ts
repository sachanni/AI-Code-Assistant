import type { Express } from "express";
import { type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { streamChatResponse, generateArchitectReview, extractProjectName } from "./services/ai";
import { codeRunner } from "./services/codeRunner";
import { smartExecution } from "./services/smartExecution";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./auth";
import {
  insertProjectSchema,
  insertFileSchema,
  insertChatSessionSchema,
  insertChatMessageSchema,
} from "@shared/schema";
import { getTemplateById, PROJECT_TEMPLATES } from "@shared/templates";

interface ExtractedFile {
  path: string;
  content: string;
  language: string;
}

function extractFilesFromResponse(response: string): ExtractedFile[] {
  const files: ExtractedFile[] = [];
  
  // Pattern 1: ### `path/to/file.ext` or ### path/to/file.ext followed by code block (with optional blank lines)
  const fileBlockRegex = /###\s+`?([^`\n]+)`?\s*\n+```(\w*)\n([\s\S]*?)```/g;
  let match;
  
  while ((match = fileBlockRegex.exec(response)) !== null) {
    let path = match[1].trim()
      .replace(/^`|`$/g, '')  // Remove backticks
      .replace(/^\*\*|\*\*$/g, '')  // Remove bold markers
      .replace(/^["']|["']$/g, '');  // Remove quotes
    
    const language = match[2] || detectLanguageFromPath(path);
    const content = match[3].trim();
    
    // Clean the path - remove any leading explanatory text
    if (path.includes(':')) {
      path = path.split(':').pop()?.trim() || path;
    }
    
    if (path && content && isValidFilePath(path)) {
      console.log(`[FileExtractor] Found file: ${path} (${content.length} chars)`);
      files.push({ path, content, language });
    }
  }
  
  // Pattern 2: Look for code blocks with file path comments at the top
  if (files.length === 0) {
    const commentPathRegex = /```(\w+)\s*\n(?:\/\/|#|\/\*)\s*(?:@file\s+)?([^\n*]+?)(?:\*\/)?\n([\s\S]*?)```/g;
    while ((match = commentPathRegex.exec(response)) !== null) {
      const language = match[1];
      let pathComment = match[2].trim();
      const content = match[3].trim();
      
      if (pathComment && content && isValidFilePath(pathComment)) {
        console.log(`[FileExtractor] Found file from comment: ${pathComment}`);
        files.push({ path: pathComment, content: `// ${pathComment}\n${content}`, language });
      }
    }
  }

  console.log(`[FileExtractor] Total files extracted: ${files.length}`);
  return files;
}

function isValidFilePath(path: string): boolean {
  const validExtensions = ['.ts', '.tsx', '.js', '.jsx', '.json', '.css', '.scss', '.html', '.md', '.txt', '.py', '.go', '.rs', '.yaml', '.yml', '.env', '.sh'];
  const hasValidExtension = validExtensions.some(ext => path.toLowerCase().endsWith(ext));
  const hasNoInvalidChars = !/[<>:"|?*]/.test(path);
  const looksLikePath = path.includes('/') || path.includes('.');
  const notTooLong = path.length < 200;
  const notInstruction = !path.toLowerCase().includes('example') && !path.toLowerCase().includes('usage');
  
  return hasValidExtension && hasNoInvalidChars && looksLikePath && notTooLong && notInstruction;
}

function detectLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    'ts': 'typescript', 'tsx': 'typescript', 'js': 'javascript', 'jsx': 'javascript',
    'json': 'json', 'css': 'css', 'scss': 'scss', 'html': 'html', 'md': 'markdown',
    'py': 'python', 'go': 'go', 'rs': 'rust', 'yaml': 'yaml', 'yml': 'yaml',
    'env': 'shell',
  };
  return langMap[ext || ''] || 'text';
}

interface WSMessage {
  type: string;
  sessionId?: string;
  projectId?: string;
  prompt?: string;
  context?: string;
  path?: string;
  content?: string;
  jobId?: string;
  language?: "javascript" | "typescript" | "python" | "bash";
  code?: string;
  timeout?: number;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication (must be before other routes)
  setupAuth(app);
  registerAuthRoutes(app);

  // WebSocket setup for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws: WebSocket) => {
    console.log("WebSocket client connected");

    ws.on("message", async (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());

        switch (message.type) {
          case "chat:message":
            await handleChatMessage(ws, message);
            break;
          case "chat:cancel":
            ws.send(JSON.stringify({ type: "chat:cancelled", sessionId: message.sessionId }));
            break;
          case "execute:start":
            await handleExecuteStart(ws, message);
            break;
          case "execute:stop":
            handleExecuteStop(ws, message);
            break;
          case "execute:smart":
            await handleSmartExecute(ws, message);
            break;
          default:
            ws.send(JSON.stringify({ type: "error", message: "Unknown message type" }));
        }
      } catch (error) {
        ws.send(JSON.stringify({ type: "error", message: "Invalid message format" }));
      }
    });

    ws.on("close", () => {
      console.log("WebSocket client disconnected");
    });
  });

  async function handleChatMessage(ws: WebSocket, message: WSMessage) {
    const { sessionId, prompt } = message;

    if (!sessionId || !prompt) {
      ws.send(JSON.stringify({ type: "chat:error", error: "Missing sessionId or prompt" }));
      return;
    }

    // Send thinking indicator
    ws.send(JSON.stringify({ type: "chat:thinking", sessionId, step: "Processing your request..." }));

    // Extract smart project name from first message and update project
    const session = await storage.getChatSession(sessionId);
    if (!session) {
      ws.send(JSON.stringify({ type: "chat:error", sessionId, error: "Session not found" }));
      return;
    }

    const existingMessages = await storage.getSessionMessages(sessionId);
    if (existingMessages.length === 0) {
      // First message - extract project name
      const projectName = await extractProjectName(prompt);
      await storage.updateProject(session.projectId, { name: projectName });
      ws.send(JSON.stringify({ 
        type: "project:updated", 
        sessionId,
        projectId: session.projectId, 
        name: projectName 
      }));
    }

    // Get conversation history
    const history = await storage.getSessionMessages(sessionId);
    const conversationHistory = history.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    // Get project files for context
    const projectFiles = await storage.getProjectFiles(session.projectId);
    const context = {
      projectFiles: projectFiles.map((f) => ({ path: f.path, content: f.content })),
      conversationHistory,
    };

    // Save user message
    await storage.createChatMessage({
      sessionId,
      role: "user",
      content: prompt,
    });

    // Stream AI response
    let fullResponse = "";
    try {
      for await (const chunk of streamChatResponse(prompt, context)) {
        fullResponse += chunk.content;
        ws.send(
          JSON.stringify({
            type: "chat:stream",
            sessionId,
            chunk: chunk.content,
            chunkType: chunk.type,
          })
        );
      }

      // Save assistant message
      const assistantMessage = await storage.createChatMessage({
        sessionId,
        role: "assistant",
        content: fullResponse,
      });

      // Extract and create files from the AI response
      const extractedFiles = extractFilesFromResponse(fullResponse);
      const createdFiles = [];
      
      for (const fileData of extractedFiles) {
        try {
          const existingFile = await storage.getFileByPath(session.projectId, fileData.path);
          
          if (existingFile) {
            const updatedFile = await storage.updateFile(existingFile.id, {
              content: fileData.content,
              language: fileData.language,
            });
            if (updatedFile) {
              createdFiles.push(updatedFile);
              ws.send(JSON.stringify({
                type: "file:updated",
                sessionId,
                projectId: session.projectId,
                file: updatedFile,
              }));
            }
          } else {
            const newFile = await storage.createFile({
              projectId: session.projectId,
              path: fileData.path,
              content: fileData.content,
              language: fileData.language,
            });
            createdFiles.push(newFile);
            ws.send(JSON.stringify({
              type: "file:created",
              sessionId,
              projectId: session.projectId,
              file: newFile,
            }));
          }
        } catch (fileError) {
          console.error(`Error creating/updating file ${fileData.path}:`, fileError);
        }
      }
      
      ws.send(JSON.stringify({
        type: "files:synced",
        sessionId,
        projectId: session.projectId,
        count: createdFiles.length,
        files: createdFiles.map(f => ({ id: f.id, path: f.path })),
      }));

      // Check if response contains code and run architect review
      if (fullResponse.includes("```")) {
        const review = await generateArchitectReview(fullResponse);
        await storage.createArchitectReview({
          messageId: assistantMessage.id,
          score: review.score,
          feedback: review.feedback,
          suggestions: review.suggestions,
          criticalIssues: review.criticalIssues,
          approved: review.approved ? "true" : "false",
        });

        ws.send(
          JSON.stringify({
            type: "architect:review",
            sessionId,
            review,
          })
        );
      }

      ws.send(JSON.stringify({ type: "chat:complete", sessionId }));
    } catch (error) {
      ws.send(JSON.stringify({
        type: "files:synced",
        sessionId,
        projectId: session?.projectId,
        count: 0,
        files: [],
      }));
      ws.send(
        JSON.stringify({
          type: "chat:error",
          sessionId,
          error: error instanceof Error ? error.message : "Unknown error",
        })
      );
    }
  }

  async function handleExecuteStart(ws: WebSocket, message: WSMessage) {
    const { jobId, language, code, timeout } = message;

    if (!jobId || !language || !code) {
      ws.send(JSON.stringify({ 
        type: "execute:error", 
        jobId, 
        error: "Missing jobId, language, or code" 
      }));
      return;
    }

    let terminated = false;

    const onOutput = (data: { jobId: string; type: string; data: string }) => {
      if (data.jobId === jobId) {
        ws.send(JSON.stringify({
          type: "execute:output",
          jobId: data.jobId,
          stream: data.type,
          data: data.data,
        }));
      }
    };

    const onComplete = (data: { jobId: string; result: any }) => {
      if (data.jobId === jobId && !terminated) {
        ws.send(JSON.stringify({
          type: "execute:complete",
          jobId: data.jobId,
          exitCode: data.result.exitCode,
          signal: data.result.signal,
          duration: data.result.duration,
        }));
        cleanup();
      }
    };

    const onError = (data: { jobId: string; error: string }) => {
      if (data.jobId === jobId) {
        terminated = true;
        ws.send(JSON.stringify({
          type: "execute:error",
          jobId: data.jobId,
          error: data.error,
        }));
        cleanup();
      }
    };

    const onTimeout = (data: { jobId: string }) => {
      if (data.jobId === jobId) {
        terminated = true;
        ws.send(JSON.stringify({
          type: "execute:timeout",
          jobId: data.jobId,
          error: "Execution timed out",
        }));
        cleanup();
      }
    };

    const onStopped = (data: { jobId: string }) => {
      if (data.jobId === jobId) {
        terminated = true;
        cleanup();
      }
    };

    const cleanup = () => {
      codeRunner.off("output", onOutput);
      codeRunner.off("complete", onComplete);
      codeRunner.off("error", onError);
      codeRunner.off("timeout", onTimeout);
      codeRunner.off("stopped", onStopped);
    };

    codeRunner.on("output", onOutput);
    codeRunner.on("complete", onComplete);
    codeRunner.on("error", onError);
    codeRunner.on("timeout", onTimeout);
    codeRunner.on("stopped", onStopped);

    ws.send(JSON.stringify({ type: "execute:started", jobId }));

    try {
      await codeRunner.execute(jobId, {
        language,
        code,
        timeout: timeout || 30000,
      });
    } catch (error) {
      if (!terminated) {
        ws.send(JSON.stringify({
          type: "execute:error",
          jobId,
          error: error instanceof Error ? error.message : "Execution failed",
        }));
        cleanup();
      }
    }
  }

  function handleExecuteStop(ws: WebSocket, message: WSMessage) {
    const { jobId } = message;

    if (!jobId) {
      ws.send(JSON.stringify({ type: "execute:error", error: "Missing jobId" }));
      return;
    }

    const stopped = codeRunner.stop(jobId);
    ws.send(JSON.stringify({ 
      type: stopped ? "execute:stopped" : "execute:error", 
      jobId,
      error: stopped ? undefined : "Job not found or already completed"
    }));
  }

  async function handleSmartExecute(ws: WebSocket, message: WSMessage) {
    const { jobId, projectId, timeout } = message;

    if (!jobId || !projectId) {
      ws.send(JSON.stringify({ 
        type: "execute:error", 
        jobId, 
        error: "Missing jobId or projectId" 
      }));
      return;
    }

    try {
      ws.send(JSON.stringify({ type: "execute:analyzing", jobId }));

      const files = await storage.getProjectFiles(projectId);
      const fileData = files.map(f => ({ path: f.path, content: f.content || "" }));
      const config = await smartExecution.detectProjectConfig(fileData);

      ws.send(JSON.stringify({ 
        type: "execute:config", 
        jobId, 
        config: {
          language: config.language,
          entryPoint: config.entryPoint,
          runCommand: config.runCommand,
          missingDependencies: config.missingDependencies,
        }
      }));

      if (!config.entryPoint || config.language === "unknown") {
        ws.send(JSON.stringify({ 
          type: "execute:error", 
          jobId, 
          error: smartExecution.getSuggestedAction(config)
        }));
        return;
      }

      if (config.runCommand.length === 0) {
        ws.send(JSON.stringify({ 
          type: "execute:error", 
          jobId, 
          error: "No run command detected for this project" 
        }));
        return;
      }

      const workDir = smartExecution.prepareProjectWorkspace(projectId, fileData);

      if ((config.language === "javascript" || config.language === "typescript") && config.hasPackageJson) {
        ws.send(JSON.stringify({ 
          type: "execute:installing", 
          jobId, 
          packages: ["dependencies from package.json"] 
        }));

        const npmInstallSuccess = await new Promise<boolean>((resolve) => {
          const child = require("child_process").spawn("npm", ["install"], {
            cwd: workDir,
            env: { ...process.env },
            shell: false,
          });

          child.stdout.on("data", (data: Buffer) => {
            ws.send(JSON.stringify({
              type: "execute:output",
              jobId,
              stream: "stdout",
              data: data.toString(),
            }));
          });

          child.stderr.on("data", (data: Buffer) => {
            ws.send(JSON.stringify({
              type: "execute:output",
              jobId,
              stream: "stderr",
              data: data.toString(),
            }));
          });

          child.on("close", (code: number) => {
            resolve(code === 0);
          });

          child.on("error", () => {
            resolve(false);
          });
        });

        if (!npmInstallSuccess) {
          ws.send(JSON.stringify({ 
            type: "execute:error", 
            jobId, 
            error: "Failed to install npm dependencies" 
          }));
          smartExecution.cleanupWorkspace(projectId);
          return;
        }
      }

      if (config.language === "python" && config.hasRequirementsTxt) {
        ws.send(JSON.stringify({ 
          type: "execute:installing", 
          jobId, 
          packages: ["dependencies from requirements.txt"] 
        }));

        const pipInstallSuccess = await new Promise<boolean>((resolve) => {
          const child = require("child_process").spawn("pip3", ["install", "-r", "requirements.txt", "--target", "."], {
            cwd: workDir,
            env: { ...process.env },
            shell: false,
          });

          child.stdout.on("data", (data: Buffer) => {
            ws.send(JSON.stringify({
              type: "execute:output",
              jobId,
              stream: "stdout",
              data: data.toString(),
            }));
          });

          child.stderr.on("data", (data: Buffer) => {
            ws.send(JSON.stringify({
              type: "execute:output",
              jobId,
              stream: "stderr",
              data: data.toString(),
            }));
          });

          child.on("close", (code: number) => {
            resolve(code === 0);
          });

          child.on("error", () => {
            resolve(false);
          });
        });

        if (!pipInstallSuccess) {
          ws.send(JSON.stringify({ 
            type: "execute:error", 
            jobId, 
            error: "Failed to install Python dependencies" 
          }));
          smartExecution.cleanupWorkspace(projectId);
          return;
        }
      }

      if (config.missingDependencies.length > 0) {
        ws.send(JSON.stringify({ 
          type: "execute:installing", 
          jobId, 
          packages: config.missingDependencies 
        }));

        const installSuccess = await smartExecution.installMissingDependencies(
          config,
          (text) => {
            ws.send(JSON.stringify({
              type: "execute:output",
              jobId,
              stream: "stdout",
              data: text,
            }));
          },
          workDir
        );

        if (!installSuccess) {
          ws.send(JSON.stringify({ 
            type: "execute:error", 
            jobId, 
            error: "Failed to install dependencies" 
          }));
          smartExecution.cleanupWorkspace(projectId);
          return;
        }
      }

      ws.send(JSON.stringify({ 
        type: "execute:started", 
        jobId, 
        command: config.runCommand.join(" ") 
      }));

      let terminated = false;

      const onOutput = (data: { jobId: string; type: string; data: string }) => {
        if (data.jobId === jobId) {
          ws.send(JSON.stringify({
            type: "execute:output",
            jobId: data.jobId,
            stream: data.type,
            data: data.data,
          }));
        }
      };

      const onComplete = (data: { jobId: string; result: any }) => {
        if (data.jobId === jobId && !terminated) {
          ws.send(JSON.stringify({
            type: "execute:complete",
            jobId: data.jobId,
            exitCode: data.result.exitCode,
            signal: data.result.signal,
            duration: data.result.duration,
          }));
          cleanup();
          smartExecution.cleanupWorkspace(projectId);
        }
      };

      const onError = (data: { jobId: string; error: string }) => {
        if (data.jobId === jobId) {
          terminated = true;
          ws.send(JSON.stringify({
            type: "execute:error",
            jobId: data.jobId,
            error: data.error,
          }));
          cleanup();
          smartExecution.cleanupWorkspace(projectId);
        }
      };

      const onTimeout = (data: { jobId: string }) => {
        if (data.jobId === jobId) {
          terminated = true;
          ws.send(JSON.stringify({
            type: "execute:timeout",
            jobId: data.jobId,
            error: "Execution timed out",
          }));
          cleanup();
          smartExecution.cleanupWorkspace(projectId);
        }
      };

      const onStopped = (data: { jobId: string }) => {
        if (data.jobId === jobId) {
          terminated = true;
          cleanup();
          smartExecution.cleanupWorkspace(projectId);
        }
      };

      const cleanup = () => {
        codeRunner.off("output", onOutput);
        codeRunner.off("complete", onComplete);
        codeRunner.off("error", onError);
        codeRunner.off("timeout", onTimeout);
        codeRunner.off("stopped", onStopped);
      };

      codeRunner.on("output", onOutput);
      codeRunner.on("complete", onComplete);
      codeRunner.on("error", onError);
      codeRunner.on("timeout", onTimeout);
      codeRunner.on("stopped", onStopped);

      const env: Record<string, string> = {};
      if (config.language === "python") {
        env.PYTHONPATH = workDir;
      }

      await codeRunner.runCommand(jobId, {
        command: config.runCommand,
        cwd: workDir,
        timeout: timeout || 30000,
        env,
      });

    } catch (error) {
      ws.send(JSON.stringify({
        type: "execute:error",
        jobId,
        error: error instanceof Error ? error.message : "Execution failed",
      }));
    }
  }

  // REST API Routes (all protected by isAuthenticated middleware)

  // Projects
  app.get("/api/projects", isAuthenticated, async (req, res) => {
    const userId = req.query.userId as string | undefined;
    const projects = await storage.getProjects(userId);
    res.json(projects);
  });

  app.get("/api/project/:id", isAuthenticated, async (req, res) => {
    const project = await storage.getProject(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.post("/api/project", isAuthenticated, async (req, res) => {
    const result = insertProjectSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid project data", errors: result.error.errors });
    }
    const project = await storage.createProject(result.data);
    res.status(201).json(project);
  });

  app.put("/api/project/:id", isAuthenticated, async (req, res) => {
    const result = insertProjectSchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid project data", errors: result.error.errors });
    }
    const project = await storage.updateProject(req.params.id, result.data);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.delete("/api/project/:id", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteProject(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.status(204).send();
  });

  // Templates
  app.get("/api/templates", isAuthenticated, async (req, res) => {
    res.json(PROJECT_TEMPLATES.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      icon: t.icon,
      tags: t.tags,
      difficulty: t.difficulty,
      estimatedTime: t.estimatedTime,
      fileCount: t.files.length
    })));
  });

  app.post("/api/project/from-template", isAuthenticated, async (req, res) => {
    try {
      const { templateId, projectName } = req.body;
      
      if (!templateId) {
        return res.status(400).json({ message: "Template ID is required" });
      }

      const template = getTemplateById(templateId);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      const project = await storage.createProject({
        name: projectName || template.name,
        description: template.description,
        language: template.tags[0] || 'typescript'
      });

      const createdFiles = [];
      for (const file of template.files) {
        const createdFile = await storage.createFile({
          projectId: project.id,
          path: file.path,
          content: file.content,
          language: file.language
        });
        createdFiles.push(createdFile);
      }

      const session = await storage.createChatSession({ projectId: project.id });

      res.status(201).json({
        project,
        files: createdFiles,
        session
      });
    } catch (error) {
      console.error("Error creating project from template:", error);
      res.status(500).json({ message: "Failed to create project from template" });
    }
  });

  // Smart Execution
  app.post("/api/project/:projectId/analyze", isAuthenticated, async (req, res) => {
    try {
      const files = await storage.getProjectFiles(req.params.projectId);
      const fileData = files.map(f => ({ path: f.path, content: f.content || "" }));
      const config = await smartExecution.detectProjectConfig(fileData);
      
      res.json({
        ...config,
        suggestion: smartExecution.getSuggestedAction(config),
      });
    } catch (error) {
      console.error("Error analyzing project:", error);
      res.status(500).json({ message: "Failed to analyze project" });
    }
  });

  app.get("/api/project/:projectId/run-config", isAuthenticated, async (req, res) => {
    try {
      const files = await storage.getProjectFiles(req.params.projectId);
      const fileData = files.map(f => ({ path: f.path, content: f.content || "" }));
      const config = await smartExecution.detectProjectConfig(fileData);
      
      res.json({
        language: config.language,
        entryPoint: config.entryPoint,
        runCommand: config.runCommand,
        missingDependencies: config.missingDependencies,
        canRun: config.entryPoint !== null && config.language !== "unknown",
        suggestion: smartExecution.getSuggestedAction(config),
      });
    } catch (error) {
      console.error("Error getting run config:", error);
      res.status(500).json({ message: "Failed to get run configuration" });
    }
  });

  // Files
  app.get("/api/project/:projectId/files", isAuthenticated, async (req, res) => {
    const files = await storage.getProjectFiles(req.params.projectId);
    res.json(files);
  });

  app.get("/api/file/:projectId/:path(*)", isAuthenticated, async (req, res) => {
    const file = await storage.getFileByPath(req.params.projectId, req.params.path);
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }
    res.json(file);
  });

  app.post("/api/file/:projectId", isAuthenticated, async (req, res) => {
    const data = { ...req.body, projectId: req.params.projectId };
    const result = insertFileSchema.safeParse(data);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid file data", errors: result.error.errors });
    }
    const file = await storage.createFile(result.data);
    res.status(201).json(file);
  });

  app.put("/api/file/:id", isAuthenticated, async (req, res) => {
    const result = insertFileSchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid file data", errors: result.error.errors });
    }
    const file = await storage.updateFile(req.params.id, result.data);
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }
    res.json(file);
  });

  app.delete("/api/file/:id", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteFile(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "File not found" });
    }
    res.status(204).send();
  });

  // Chat Sessions
  app.get("/api/chat/sessions/:projectId", isAuthenticated, async (req, res) => {
    const sessions = await storage.getProjectChatSessions(req.params.projectId);
    res.json(sessions);
  });

  app.post("/api/chat/session", isAuthenticated, async (req, res) => {
    const result = insertChatSessionSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid session data", errors: result.error.errors });
    }
    const session = await storage.createChatSession(result.data);
    res.status(201).json(session);
  });

  app.get("/api/chat/history/:sessionId", isAuthenticated, async (req, res) => {
    const messages = await storage.getSessionMessages(req.params.sessionId);
    res.json(messages);
  });

  app.delete("/api/chat/session/:sessionId", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteChatSession(req.params.sessionId);
    if (!deleted) {
      return res.status(404).json({ message: "Session not found" });
    }
    res.status(204).send();
  });

  // Architect Reviews
  app.get("/api/architect/review/:messageId", isAuthenticated, async (req, res) => {
    const review = await storage.getMessageReview(req.params.messageId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    res.json(review);
  });

  // Project Export (ZIP Download)
  app.get("/api/project/:projectId/export", isAuthenticated, async (req, res) => {
    try {
      const project = await storage.getProject(req.params.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const files = await storage.getProjectFiles(req.params.projectId);
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files to export" });
      }

      const { createZipStream, getContentType, getFilename } = await import('./services/export');
      
      const exportFiles = files.map(f => ({
        path: f.path,
        content: f.content || ''
      }));

      const zipStream = createZipStream({
        projectName: project.name,
        files: exportFiles,
        includeReadme: true,
        includeDependencies: true
      });

      res.setHeader('Content-Type', getContentType());
      res.setHeader('Content-Disposition', `attachment; filename="${getFilename(project.name)}"`);
      res.setHeader('Cache-Control', 'no-cache');
      
      zipStream.pipe(res);

      zipStream.on('error', (err) => {
        console.error('ZIP stream error:', err);
        if (!res.headersSent) {
          res.status(500).json({ message: "Export failed" });
        }
      });

    } catch (error) {
      console.error("Error exporting project:", error);
      res.status(500).json({ message: "Failed to export project" });
    }
  });

  // AI Provider Settings
  app.get("/api/settings/ai-providers", isAuthenticated, async (_req, res) => {
    const { getAvailableProviders, getAIProvider } = await import('./services/ai-provider');
    res.json({
      providers: getAvailableProviders(),
      current: getAIProvider()
    });
  });

  app.post("/api/settings/ai-provider", isAuthenticated, async (req, res) => {
    const { provider, fallbackEnabled } = req.body;
    const { setAIProvider, getAIProvider } = await import('./services/ai-provider');
    
    if (provider && !['gemini', 'openai', 'auto'].includes(provider)) {
      return res.status(400).json({ message: "Invalid provider" });
    }

    setAIProvider({ 
      provider: provider || undefined, 
      fallbackEnabled: fallbackEnabled !== undefined ? fallbackEnabled : undefined 
    });
    
    res.json(getAIProvider());
  });

  return httpServer;
}
