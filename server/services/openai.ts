import OpenAI from "openai";

const OPENAI_BASE_URL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
const OPENAI_API_KEY = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

let openaiClient: OpenAI | null = null;

if (OPENAI_BASE_URL && OPENAI_API_KEY) {
  openaiClient = new OpenAI({
    baseURL: OPENAI_BASE_URL,
    apiKey: OPENAI_API_KEY,
  });
}

export function isOpenAIAvailable(): boolean {
  return openaiClient !== null;
}

export interface OpenAIStreamChunk {
  type: "thinking" | "explanation" | "code" | "file" | "text";
  content: string;
  metadata?: {
    language?: string;
    filename?: string;
  };
}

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

Guidelines:
- Write TypeScript by default unless specified otherwise
- Use modern syntax and features
- Include proper error handling
- Keep explanations brief - focus on generating the actual files
- Generate complete, runnable code in properly structured files`;

export async function* streamOpenAIResponse(
  prompt: string,
  conversationHistory?: { role: "user" | "assistant"; content: string }[]
): AsyncGenerator<OpenAIStreamChunk> {
  if (!openaiClient) {
    yield { type: "text", content: "OpenAI service is not configured." };
    return;
  }

  try {
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
    ];

    if (conversationHistory) {
      for (const msg of conversationHistory) {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    messages.push({ role: "user", content: prompt });

    yield { type: "thinking", content: "" };

    const stream = await openaiClient.chat.completions.create({
      model: "gpt-4o",
      messages,
      stream: true,
      max_tokens: 8192,
      temperature: 0.7,
    });

    let inCodeBlock = false;
    let accumulatedContent = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        accumulatedContent += content;

        const codeBlockMatches = (accumulatedContent.match(/```/g) || []).length;
        inCodeBlock = codeBlockMatches % 2 === 1;

        const chunkType = detectChunkType(content, inCodeBlock, accumulatedContent);
        yield { type: chunkType, content };
      }
    }
  } catch (error: any) {
    console.error("OpenAI streaming error:", error);
    
    if (error?.message?.includes("FREE_CLOUD_BUDGET_EXCEEDED")) {
      yield {
        type: "text",
        content: "Cloud budget exceeded. Please check your Replit credits.",
      };
      return;
    }

    yield {
      type: "text",
      content: `OpenAI error: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

function detectChunkType(
  text: string,
  inCodeBlock: boolean,
  accumulatedContent: string
): "code" | "explanation" | "text" {
  if (inCodeBlock || text.includes("```")) {
    return "code";
  }
  if (
    accumulatedContent.length < 200 ||
    text.includes("I'll") ||
    text.includes("Let me") ||
    text.includes("Here's")
  ) {
    return "explanation";
  }
  return "text";
}

export async function generateWithOpenAI(prompt: string): Promise<string> {
  if (!openaiClient) {
    throw new Error("OpenAI service is not configured");
  }

  const response = await openaiClient.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    max_tokens: 8192,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || "";
}

export async function extractProjectNameWithOpenAI(prompt: string): Promise<string> {
  if (!openaiClient) {
    return "new-project";
  }

  try {
    const response = await openaiClient.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Analyze this user prompt and suggest a short, kebab-case project name (2-4 words, lowercase, hyphens only). Examples: "todo-api", "weather-app", "chat-bot", "expense-tracker".

User prompt: "${prompt}"

Respond with ONLY the project name, nothing else. No quotes, no explanation.`,
        },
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
    console.error("OpenAI project name extraction error:", error);
    return "new-project";
  }
}

export async function generateArchitectReviewWithOpenAI(code: string): Promise<{
  score: number;
  feedback: Record<string, { score: number; feedback: string }>;
  suggestions: string[];
  criticalIssues: string[];
  approved: boolean;
}> {
  if (!openaiClient) {
    return {
      score: 0,
      feedback: {},
      suggestions: ["OpenAI service not configured"],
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
    const response = await openaiClient.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: reviewPrompt }],
      max_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const text = response.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(text);

    return {
      score: parsed.overallScore || 5,
      feedback: parsed.categories || {},
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      criticalIssues: Array.isArray(parsed.criticalIssues) ? parsed.criticalIssues : [],
      approved: Boolean(parsed.approved),
    };
  } catch (error) {
    console.error("OpenAI architect review error:", error);
    return {
      score: 0,
      feedback: {},
      suggestions: [],
      criticalIssues: [
        `Review failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      ],
      approved: false,
    };
  }
}
