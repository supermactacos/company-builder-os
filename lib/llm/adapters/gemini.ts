import type { LlmAdapter, LlmCompletionRequest } from "@/lib/llm/types";

/** Placeholder — wire Google Gemini when you add API keys and safety settings. */
export function createGeminiAdapter(): LlmAdapter {
  return {
    id: "gemini",
    async complete(req: LlmCompletionRequest) {
      void req;
      throw new Error(
        "Gemini adapter is not wired yet. Use the OpenAI-compatible adapter or implement lib/llm/adapters/gemini.ts.",
      );
    },
  };
}
