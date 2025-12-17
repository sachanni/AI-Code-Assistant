import { streamChatResponse, extractProjectName, generateArchitectReview, StreamChunk, ChatContext } from './ai';
import { streamOpenAIResponse, extractProjectNameWithOpenAI, generateArchitectReviewWithOpenAI, isOpenAIAvailable, OpenAIStreamChunk } from './openai';

export type AIProvider = 'gemini' | 'openai' | 'auto';

interface ProviderConfig {
  provider: AIProvider;
  fallbackEnabled: boolean;
}

let currentConfig: ProviderConfig = {
  provider: 'auto',
  fallbackEnabled: true,
};

export function setAIProvider(config: Partial<ProviderConfig>) {
  currentConfig = { ...currentConfig, ...config };
}

export function getAIProvider(): ProviderConfig {
  return { ...currentConfig };
}

export function getAvailableProviders(): { id: AIProvider; name: string; available: boolean }[] {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_INTEGRATIONS_GEMINI_API_KEY;
  const isGeminiAvailable = !!geminiKey && geminiKey !== '_DUMMY_API_KEY_';
  
  return [
    { id: 'gemini', name: 'Google Gemini', available: isGeminiAvailable },
    { id: 'openai', name: 'OpenAI GPT-4', available: isOpenAIAvailable() },
    { id: 'auto', name: 'Auto (with fallback)', available: isGeminiAvailable || isOpenAIAvailable() },
  ];
}

function isGeminiAvailable(): boolean {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_INTEGRATIONS_GEMINI_API_KEY;
  return !!geminiKey && geminiKey !== '_DUMMY_API_KEY_';
}

export async function* streamWithFallback(
  prompt: string,
  context?: ChatContext
): AsyncGenerator<StreamChunk | OpenAIStreamChunk> {
  const { provider, fallbackEnabled } = currentConfig;
  
  const shouldUseGemini = provider === 'gemini' || (provider === 'auto' && isGeminiAvailable());
  const shouldUseOpenAI = provider === 'openai' || (provider === 'auto' && !isGeminiAvailable() && isOpenAIAvailable());
  
  let primaryFailed = false;
  let errorMessage = '';

  if (shouldUseGemini) {
    try {
      let hasYielded = false;
      for await (const chunk of streamChatResponse(prompt, context)) {
        if (chunk.content.includes('AI service is not configured')) {
          primaryFailed = true;
          errorMessage = chunk.content;
          break;
        }
        hasYielded = true;
        yield chunk;
      }
      if (hasYielded) return;
    } catch (error) {
      console.error('Gemini provider failed:', error);
      primaryFailed = true;
      errorMessage = error instanceof Error ? error.message : 'Unknown error';
    }
  }

  if (shouldUseOpenAI || (primaryFailed && fallbackEnabled && isOpenAIAvailable())) {
    if (primaryFailed) {
      yield { type: 'text', content: '\n\n*Switching to OpenAI fallback...*\n\n' };
    }
    
    try {
      for await (const chunk of streamOpenAIResponse(prompt, context?.conversationHistory)) {
        yield chunk;
      }
      return;
    } catch (error) {
      console.error('OpenAI provider failed:', error);
      yield { 
        type: 'text', 
        content: `AI service error: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  }

  if (!shouldUseGemini && !shouldUseOpenAI && !isOpenAIAvailable() && !isGeminiAvailable()) {
    yield { 
      type: 'text', 
      content: 'No AI providers are configured. Please set up Gemini or OpenAI API keys in the Secrets tab.' 
    };
  }
}

export async function extractProjectNameWithFallback(prompt: string): Promise<string> {
  const { provider } = currentConfig;
  
  if (provider === 'gemini' || (provider === 'auto' && isGeminiAvailable())) {
    try {
      return await extractProjectName(prompt);
    } catch (error) {
      console.error('Gemini extractProjectName failed:', error);
      if (isOpenAIAvailable()) {
        return await extractProjectNameWithOpenAI(prompt);
      }
    }
  }
  
  if (provider === 'openai' || (provider === 'auto' && isOpenAIAvailable())) {
    return await extractProjectNameWithOpenAI(prompt);
  }
  
  return 'new-project';
}

export async function generateArchitectReviewWithFallback(code: string): Promise<{
  score: number;
  feedback: Record<string, { score: number; feedback: string }>;
  suggestions: string[];
  criticalIssues: string[];
  approved: boolean;
}> {
  const { provider } = currentConfig;
  
  if (provider === 'gemini' || (provider === 'auto' && isGeminiAvailable())) {
    try {
      return await generateArchitectReview(code);
    } catch (error) {
      console.error('Gemini architect review failed:', error);
      if (isOpenAIAvailable()) {
        return await generateArchitectReviewWithOpenAI(code);
      }
    }
  }
  
  if (provider === 'openai' || (provider === 'auto' && isOpenAIAvailable())) {
    return await generateArchitectReviewWithOpenAI(code);
  }
  
  return {
    score: 0,
    feedback: {},
    suggestions: ['No AI provider available'],
    criticalIssues: ['Cannot perform review without AI service'],
    approved: false,
  };
}
