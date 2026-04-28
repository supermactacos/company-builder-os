export type LlmMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LlmCompletionRequest = {
  messages: LlmMessage[];
  model: string;
  temperature?: number;
};

export type LlmCompletionResult = {
  text: string;
  inputTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
};

export type LlmAdapter = {
  id: "openai_compatible" | "anthropic" | "gemini" | "perplexity";
  complete: (req: LlmCompletionRequest) => Promise<LlmCompletionResult>;
};
