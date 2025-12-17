import { GoogleGenAI, Content } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.AI_INTEGRATIONS_GEMINI_API_KEY;

if (!GEMINI_API_KEY || GEMINI_API_KEY === "_DUMMY_API_KEY_") {
  console.warn("Gemini API key not configured - AI features will not work");
}

const ai = GEMINI_API_KEY && GEMINI_API_KEY !== "_DUMMY_API_KEY_"
  ? new GoogleGenAI({ apiKey: GEMINI_API_KEY })
  : null;

const SYSTEM_PROMPT = `You are an expert software developer AI assistant. Your role is to:

1. Understand user requirements from natural language descriptions
2. Generate clean, production-ready code
3. Follow best practices and design patterns
4. Create well-structured project files

CRITICAL FILE FORMAT RULES - You MUST follow this exact format for EVERY file you generate:

### path/to/filename.ext

\`\`\`language
code content here
\`\`\`

IMPORTANT:
- The ### header MUST be immediately followed by the filepath (e.g., "### src/index.ts")
- NO extra text, backticks, or formatting around the filepath in the header
- The code block MUST start on the very next line after the header
- Include the language identifier in the code fence (typescript, javascript, json, etc.)
- Generate ALL files needed for the project to work
- Use relative paths from project root (e.g., src/app.ts, not just app.ts)

Example correct format:

### src/index.ts

\`\`\`typescript
import express from 'express';
const app = express();
app.listen(3000);
\`\`\`

### package.json

\`\`\`json
{
  "name": "my-app",
  "scripts": { "start": "node src/index.js" }
}
\`\`\`

Guidelines:
- Write TypeScript by default unless specified otherwise
- Use modern syntax and features
- Include proper error handling
- Keep explanations brief - focus on generating the actual files
- Generate complete, runnable code in properly structured files`;

export interface StreamChunk {
  type: "thinking" | "explanation" | "code" | "file" | "text";
  content: string;
  metadata?: {
    language?: string;
    filename?: string;
    step?: number;
    totalSteps?: number;
  };
}

function detectChunkType(text: string, inCodeBlock: boolean, accumulatedContent: string): "code" | "explanation" | "text" {
  if (inCodeBlock || text.includes("```")) {
    return "code";
  }
  if (accumulatedContent.length < 200 || text.includes("I'll") || text.includes("Let me") || text.includes("Here's")) {
    return "explanation";
  }
  return "text";
}

export interface ChatContext {
  projectFiles?: { path: string; content: string }[];
  conversationHistory?: { role: "user" | "assistant"; content: string }[];
}

export async function* streamChatResponse(
  prompt: string,
  context?: ChatContext
): AsyncGenerator<StreamChunk> {
  if (!ai) {
    yield { type: "text", content: "AI service is not configured. Please set up the Gemini API key in the Secrets tab." };
    return;
  }

  try {
    let fullPrompt = prompt;
    
    if (context?.projectFiles && context.projectFiles.length > 0) {
      fullPrompt = `Current project files:\n${context.projectFiles
        .map((f) => `### ${f.path}\n\`\`\`\n${f.content}\n\`\`\``)
        .join("\n\n")}\n\nUser request: ${prompt}`;
    }

    const contents: Content[] = [];

    if (context?.conversationHistory) {
      for (const msg of context.conversationHistory) {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }],
        });
      }
    }

    contents.push({ role: "user", parts: [{ text: fullPrompt }] });

    yield { type: "thinking", content: "" };

    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 8192,
        temperature: 0.7,
      },
      contents,
    });

    let inCodeBlock = false;
    let accumulatedContent = "";

    for await (const chunk of response) {
      const text = chunk.text;
      if (text) {
        accumulatedContent += text;
        
        const codeBlockMatches = (accumulatedContent.match(/```/g) || []).length;
        inCodeBlock = codeBlockMatches % 2 === 1;
        
        const chunkType = detectChunkType(text, inCodeBlock, accumulatedContent);
        yield { type: chunkType, content: text };
      }
    }
  } catch (error) {
    console.error("AI streaming error:", error);
    yield {
      type: "text",
      content: `Error generating response: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

export async function extractProjectName(prompt: string): Promise<string> {
  if (!ai) {
    return "new-project";
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        maxOutputTokens: 50,
        temperature: 0.3,
      },
      contents: `Analyze this user prompt and suggest a short, kebab-case project name (2-4 words, lowercase, hyphens only). Examples: "todo-api", "weather-app", "chat-bot", "expense-tracker".

User prompt: "${prompt}"

Respond with ONLY the project name, nothing else. No quotes, no explanation.`,
    });

    const name = (response.text || "new-project")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .substring(0, 30);

    return name || "new-project";
  } catch (error) {
    console.error("Project name extraction error:", error);
    return "new-project";
  }
}

export async function generateArchitectReview(code: string): Promise<{
  score: number;
  feedback: Record<string, { score: number; feedback: string }>;
  suggestions: string[];
  criticalIssues: string[];
  approved: boolean;
}> {
  if (!ai) {
    return {
      score: 0,
      feedback: {},
      suggestions: ["AI service not configured"],
      criticalIssues: ["Cannot perform review without AI service"],
      approved: false,
    };
  }

  const reviewPrompt = `Review the following code and provide a structured analysis:

\`\`\`
${code}
\`\`\`

Respond with a JSON object containing:
{
  "overallScore": 1-10,
  "categories": {
    "codeQuality": { "score": 1-10, "feedback": "..." },
    "bestPractices": { "score": 1-10, "feedback": "..." },
    "security": { "score": 1-10, "feedback": "..." },
    "performance": { "score": 1-10, "feedback": "..." },
    "maintainability": { "score": 1-10, "feedback": "..." }
  },
  "suggestions": ["..."],
  "criticalIssues": ["..."],
  "approved": true/false
}

Only respond with valid JSON, no markdown or other text.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
      contents: reviewPrompt,
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
    
    let parsed;
    try {
      parsed = JSON.parse(cleanedText);
    } catch (parseError) {
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          parsed = {};
        }
      } else {
        parsed = {};
      }
    }

    return {
      score: parsed.overallScore || 5,
      feedback: parsed.categories || {},
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      criticalIssues: Array.isArray(parsed.criticalIssues) ? parsed.criticalIssues : [],
      approved: Boolean(parsed.approved),
    };
  } catch (error) {
    console.error("Architect review error:", error);
    return {
      score: 0,
      feedback: {},
      suggestions: [],
      criticalIssues: [`Review failed: ${error instanceof Error ? error.message : "Unknown error"}`],
      approved: false,
    };
  }
}
