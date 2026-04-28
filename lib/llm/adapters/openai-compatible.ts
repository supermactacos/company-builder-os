import type { LlmAdapter, LlmCompletionRequest } from "@/lib/llm/types";

function chatCompletionsUrl(baseUrl: string) {
  const trimmed = baseUrl.replace(/\/$/, "");
  if (trimmed.endsWith("/v1")) return `${trimmed}/chat/completions`;
  return `${trimmed}/v1/chat/completions`;
}

/**
 * OpenAI-compatible chat completions (OpenAI, LM Studio, vLLM, etc.).
 */
export function createOpenAiCompatibleAdapter(config: {
  baseUrl: string;
  apiKey: string;
}): LlmAdapter {
  return {
    id: "openai_compatible",
    async complete(req: LlmCompletionRequest) {
      const url = chatCompletionsUrl(config.baseUrl);
      const started = Date.now();
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: req.model,
          messages: req.messages,
          temperature: req.temperature ?? 0.2,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(
          `OpenAI-compatible request failed (${res.status}): ${errText.slice(0, 500)}`,
        );
      }

      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };

      const text = json.choices?.[0]?.message?.content ?? "";
      const latencyMs = Date.now() - started;

      return {
        text,
        inputTokens: json.usage?.prompt_tokens,
        outputTokens: json.usage?.completion_tokens,
        latencyMs,
      };
    },
  };
}
