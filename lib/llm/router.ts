import { createAnthropicAdapter } from "@/lib/llm/adapters/anthropic";
import { createGeminiAdapter } from "@/lib/llm/adapters/gemini";
import { createOpenAiCompatibleAdapter } from "@/lib/llm/adapters/openai-compatible";
import { createPerplexityAdapter } from "@/lib/llm/adapters/perplexity";
import type { LlmAdapter } from "@/lib/llm/types";

export type RoutedProvider =
  | "openai_compatible"
  | "anthropic"
  | "gemini"
  | "perplexity";

export function tryCreateOpenAiCompatibleAdapter(): LlmAdapter | null {
  const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL?.trim();
  if (!baseUrl) return null;

  const apiKey = process.env.OPENAI_COMPATIBLE_API_KEY ?? "lm-studio";
  return createOpenAiCompatibleAdapter({ baseUrl, apiKey });
}

export function defaultOpenAiCompatibleModel(projectDefaultModel?: string | null) {
  return (
    projectDefaultModel?.trim() ||
    process.env.OPENAI_COMPATIBLE_DEFAULT_MODEL?.trim() ||
    "local-model"
  );
}

export function getAdapterByProvider(provider: RoutedProvider): LlmAdapter {
  switch (provider) {
    case "openai_compatible": {
      const adapter = tryCreateOpenAiCompatibleAdapter();
      if (!adapter) {
        throw new Error(
          "OPENAI_COMPATIBLE_BASE_URL is not set. Add it to call OpenAI-compatible endpoints (including LM Studio).",
        );
      }
      return adapter;
    }
    case "anthropic":
      return createAnthropicAdapter();
    case "gemini":
      return createGeminiAdapter();
    case "perplexity":
      return createPerplexityAdapter();
    default: {
      const _exhaustive: never = provider;
      return _exhaustive;
    }
  }
}
