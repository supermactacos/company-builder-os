import type { LlmAdapter, LlmCompletionRequest } from "@/lib/llm/types";

/** Placeholder — wire Perplexity or another web-augmented research provider. */
export function createPerplexityAdapter(): LlmAdapter {
  return {
    id: "perplexity",
    async complete(req: LlmCompletionRequest) {
      void req;
      throw new Error(
        "Perplexity / web-research adapter is not wired yet. Capture research manually in Idea intake for now.",
      );
    },
  };
}
