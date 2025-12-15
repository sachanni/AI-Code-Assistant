import type { Express } from "express";
import { type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { streamChatResponse, generateArchitectReview, extractProjectName } from "./services/ai";
import {
  insertProjectSchema,
  insertFileSchema,
  insertChatSessionSchema,
  insertChatMessageSchema,
} from "@shared/schema";

interface WSMessage {
  type: string;
  sessionId?: string;
  projectId?: string;
  prompt?: string;
  context?: string;
  path?: string;
  content?: string;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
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
            // Cancel would need AbortController - simplified for now
            ws.send(JSON.stringify({ type: "chat:cancelled", sessionId: message.sessionId }));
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
      ws.send(
        JSON.stringify({
          type: "chat:error",
          sessionId,
          error: error instanceof Error ? error.message : "Unknown error",
        })
      );
    }
  }

  // REST API Routes

  // Projects
  app.get("/api/projects", async (req, res) => {
    const userId = req.query.userId as string | undefined;
    const projects = await storage.getProjects(userId);
    res.json(projects);
  });

  app.get("/api/project/:id", async (req, res) => {
    const project = await storage.getProject(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.post("/api/project", async (req, res) => {
    const result = insertProjectSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid project data", errors: result.error.errors });
    }
    const project = await storage.createProject(result.data);
    res.status(201).json(project);
  });

  app.put("/api/project/:id", async (req, res) => {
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

  app.delete("/api/project/:id", async (req, res) => {
    const deleted = await storage.deleteProject(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.status(204).send();
  });

  // Files
  app.get("/api/project/:projectId/files", async (req, res) => {
    const files = await storage.getProjectFiles(req.params.projectId);
    res.json(files);
  });

  app.get("/api/file/:projectId/:path(*)", async (req, res) => {
    const file = await storage.getFileByPath(req.params.projectId, req.params.path);
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }
    res.json(file);
  });

  app.post("/api/file/:projectId", async (req, res) => {
    const data = { ...req.body, projectId: req.params.projectId };
    const result = insertFileSchema.safeParse(data);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid file data", errors: result.error.errors });
    }
    const file = await storage.createFile(result.data);
    res.status(201).json(file);
  });

  app.put("/api/file/:id", async (req, res) => {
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

  app.delete("/api/file/:id", async (req, res) => {
    const deleted = await storage.deleteFile(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "File not found" });
    }
    res.status(204).send();
  });

  // Chat Sessions
  app.get("/api/chat/sessions/:projectId", async (req, res) => {
    const sessions = await storage.getProjectChatSessions(req.params.projectId);
    res.json(sessions);
  });

  app.post("/api/chat/session", async (req, res) => {
    const result = insertChatSessionSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid session data", errors: result.error.errors });
    }
    const session = await storage.createChatSession(result.data);
    res.status(201).json(session);
  });

  app.get("/api/chat/history/:sessionId", async (req, res) => {
    const messages = await storage.getSessionMessages(req.params.sessionId);
    res.json(messages);
  });

  app.delete("/api/chat/session/:sessionId", async (req, res) => {
    const deleted = await storage.deleteChatSession(req.params.sessionId);
    if (!deleted) {
      return res.status(404).json({ message: "Session not found" });
    }
    res.status(204).send();
  });

  // Architect Reviews
  app.get("/api/architect/review/:messageId", async (req, res) => {
    const review = await storage.getMessageReview(req.params.messageId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    res.json(review);
  });

  return httpServer;
}
