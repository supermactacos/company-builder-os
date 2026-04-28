import type { LlmAdapter, LlmCompletionRequest } from "@/lib/llm/types";

/** Placeholder — wire Anthropic Messages API when you add keys and billing controls. */
export function createAnthropicAdapter(): LlmAdapter {
  return {
    id: "anthropic",
    async complete(req: LlmCompletionRequest) {
      void req;
      throw new Error(
        "Anthropic adapter is not wired yet. Use the OpenAI-compatible adapter (e.g. LM Studio) or implement lib/llm/adapters/anthropic.ts.",
      );
    },
  };
}
