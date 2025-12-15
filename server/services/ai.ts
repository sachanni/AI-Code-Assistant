import OpenAI from "openai";

const GEMINI_API_KEY = process.env.AI_INTEGRATIONS_GEMINI_API_KEY;
const GEMINI_BASE_URL = process.env.AI_INTEGRATIONS_GEMINI_BASE_URL;

if (!GEMINI_API_KEY || !GEMINI_BASE_URL) {
  console.warn("AI Integrations not configured - AI features will not work");
}

const openai = GEMINI_API_KEY && GEMINI_BASE_URL
  ? new OpenAI({
      apiKey: GEMINI_API_KEY,
      baseURL: GEMINI_BASE_URL,
    })
  : null;

const SYSTEM_PROMPT = `You are an expert software developer AI assistant. Your role is to:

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

Format your responses with clear sections:
- Use markdown for formatting
- Use code blocks with language tags for code
- Clearly separate file contents with headers like "### filename.ts"`;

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
  if (!openai) {
    yield { type: "text", content: "AI service is not configured. Please set up the Gemini API integration." };
    return;
  }

  try {
    let fullPrompt = prompt;
    
    if (context?.projectFiles && context.projectFiles.length > 0) {
      fullPrompt = `Current project files:\n${context.projectFiles
        .map((f) => `### ${f.path}\n\`\`\`\n${f.content}\n\`\`\``)
        .join("\n\n")}\n\nUser request: ${prompt}`;
    }

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
    ];

    if (context?.conversationHistory) {
      for (const msg of context.conversationHistory) {
        messages.push({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content,
        });
      }
    }

    messages.push({ role: "user", content: fullPrompt });

    yield { type: "thinking", content: "" };

    const stream = await openai.chat.completions.create({
      model: "gemini-2.5-flash",
      messages,
      stream: true,
      max_tokens: 8192,
      temperature: 0.7,
    });

    let inCodeBlock = false;
    let accumulatedContent = "";

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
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
  if (!openai) {
    return "new-project";
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [
        {
          role: "user",
          content: `Analyze this user prompt and suggest a short, kebab-case project name (2-4 words, lowercase, hyphens only). Examples: "todo-api", "weather-app", "chat-bot", "expense-tracker".

User prompt: "${prompt}"

Respond with ONLY the project name, nothing else. No quotes, no explanation.`
        }
      ],
      max_tokens: 50,
      temperature: 0.3,
    });

    const name = (response.choices[0]?.message?.content || "new-project")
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
  if (!openai) {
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
    const response = await openai.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: reviewPrompt }],
      max_tokens: 4096,
    });

    const text = response.choices[0]?.message?.content || "{}";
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
