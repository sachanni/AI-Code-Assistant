import { eq, and } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  projects,
  files,
  chatSessions,
  chatMessages,
  architectReviews,
  type User,
  type InsertUser,
  type Project,
  type InsertProject,
  type File,
  type InsertFile,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type ArchitectReview,
  type InsertArchitectReview,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Projects
  getProject(id: string): Promise<Project | undefined>;
  getProjects(userId?: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  // Files
  getFile(id: string): Promise<File | undefined>;
  getFileByPath(projectId: string, path: string): Promise<File | undefined>;
  getProjectFiles(projectId: string): Promise<File[]>;
  createFile(file: InsertFile): Promise<File>;
  updateFile(id: string, file: Partial<InsertFile>): Promise<File | undefined>;
  deleteFile(id: string): Promise<boolean>;

  // Chat Sessions
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getProjectChatSessions(projectId: string): Promise<ChatSession[]>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  deleteChatSession(id: string): Promise<boolean>;

  // Chat Messages
  getChatMessage(id: string): Promise<ChatMessage | undefined>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  updateChatMessage(id: string, message: Partial<InsertChatMessage>): Promise<ChatMessage | undefined>;
  deleteChatMessage(id: string): Promise<boolean>;

  // Architect Reviews
  getArchitectReview(id: string): Promise<ArchitectReview | undefined>;
  getMessageReview(messageId: string): Promise<ArchitectReview | undefined>;
  createArchitectReview(review: InsertArchitectReview): Promise<ArchitectReview>;
  updateArchitectReview(id: string, review: Partial<InsertArchitectReview>): Promise<ArchitectReview | undefined>;
  deleteArchitectReview(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  // Projects
  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getProjects(userId?: string): Promise<Project[]> {
    if (userId) {
      return db.select().from(projects).where(eq(projects.userId, userId));
    }
    return db.select().from(projects);
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [created] = await db.insert(projects).values(project).returning();
    return created;
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db
      .update(projects)
      .set({ ...project, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id)).returning();
    return result.length > 0;
  }

  // Files
  async getFile(id: string): Promise<File | undefined> {
    const [file] = await db.select().from(files).where(eq(files.id, id));
    return file;
  }

  async getFileByPath(projectId: string, path: string): Promise<File | undefined> {
    const [file] = await db
      .select()
      .from(files)
      .where(and(eq(files.projectId, projectId), eq(files.path, path)));
    return file;
  }

  async getProjectFiles(projectId: string): Promise<File[]> {
    return db.select().from(files).where(eq(files.projectId, projectId));
  }

  async createFile(file: InsertFile): Promise<File> {
    const [created] = await db.insert(files).values(file).returning();
    return created;
  }

  async updateFile(id: string, file: Partial<InsertFile>): Promise<File | undefined> {
    const [updated] = await db
      .update(files)
      .set({ ...file, updatedAt: new Date() })
      .where(eq(files.id, id))
      .returning();
    return updated;
  }

  async deleteFile(id: string): Promise<boolean> {
    const result = await db.delete(files).where(eq(files.id, id)).returning();
    return result.length > 0;
  }

  // Chat Sessions
  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return session;
  }

  async getProjectChatSessions(projectId: string): Promise<ChatSession[]> {
    return db.select().from(chatSessions).where(eq(chatSessions.projectId, projectId));
  }

  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [created] = await db.insert(chatSessions).values(session).returning();
    return created;
  }

  async deleteChatSession(id: string): Promise<boolean> {
    const result = await db.delete(chatSessions).where(eq(chatSessions.id, id)).returning();
    return result.length > 0;
  }

  // Chat Messages
  async getChatMessage(id: string): Promise<ChatMessage | undefined> {
    const [message] = await db.select().from(chatMessages).where(eq(chatMessages.id, id));
    return message;
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId));
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db.insert(chatMessages).values(message).returning();
    return created;
  }

  async updateChatMessage(id: string, message: Partial<InsertChatMessage>): Promise<ChatMessage | undefined> {
    const [updated] = await db
      .update(chatMessages)
      .set(message)
      .where(eq(chatMessages.id, id))
      .returning();
    return updated;
  }

  async deleteChatMessage(id: string): Promise<boolean> {
    const result = await db.delete(chatMessages).where(eq(chatMessages.id, id)).returning();
    return result.length > 0;
  }

  // Architect Reviews
  async getArchitectReview(id: string): Promise<ArchitectReview | undefined> {
    const [review] = await db.select().from(architectReviews).where(eq(architectReviews.id, id));
    return review;
  }

  async getMessageReview(messageId: string): Promise<ArchitectReview | undefined> {
    const [review] = await db
      .select()
      .from(architectReviews)
      .where(eq(architectReviews.messageId, messageId));
    return review;
  }

  async createArchitectReview(review: InsertArchitectReview): Promise<ArchitectReview> {
    const [created] = await db.insert(architectReviews).values(review).returning();
    return created;
  }

  async updateArchitectReview(id: string, review: Partial<InsertArchitectReview>): Promise<ArchitectReview | undefined> {
    const [updated] = await db
      .update(architectReviews)
      .set(review)
      .where(eq(architectReviews.id, id))
      .returning();
    return updated;
  }

  async deleteArchitectReview(id: string): Promise<boolean> {
    const result = await db.delete(architectReviews).where(eq(architectReviews.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
