"use server";

import { requireUser } from "@/lib/auth/get-user";
import type { AgentTaskStatus } from "@/lib/db/schema";
import {
  appendTaskOutput,
  getAgentTask,
  updateAgentTaskStatus,
} from "@/lib/services/agent-tasks";
import { getProjectForUser } from "@/lib/services/projects";
import { logModelCall } from "@/lib/services/model-calls";
import { defaultOpenAiCompatibleModel, tryCreateOpenAiCompatibleAdapter } from "@/lib/llm/router";
import { revalidatePath } from "next/cache";

function revalidateAgents(projectId: string) {
  revalidatePath(`/projects/${projectId}/agents`);
}

export async function setAgentTaskStatusAction(formData: FormData) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const taskId = formData.get("taskId")?.toString();
  const status = formData.get("status")?.toString() as AgentTaskStatus;

  if (!projectId || !taskId || !status) {
    throw new Error("Missing fields");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  await updateAgentTaskStatus(user.id, taskId, status);
  revalidateAgents(projectId);
}

export async function appendPlaceholderOutputAction(formData: FormData) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const taskId = formData.get("taskId")?.toString();

  if (!projectId || !taskId) {
    throw new Error("Missing fields");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  const body =
    "Placeholder output. Replace this with real notes, or configure OPENAI_COMPATIBLE_BASE_URL to generate drafts.";

  await appendTaskOutput(user.id, taskId, body);
  revalidateAgents(projectId);
}

export async function generateAgentDraftAction(formData: FormData) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const taskId = formData.get("taskId")?.toString();

  if (!projectId || !taskId) {
    throw new Error("Missing fields");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  const taskRow = await getAgentTask(user.id, taskId);
  if (!taskRow) {
    throw new Error("Task not found");
  }

  const adapter = tryCreateOpenAiCompatibleAdapter();
  const model = defaultOpenAiCompatibleModel(bundle.project.defaultModel);

  if (!adapter) {
    await appendTaskOutput(
      user.id,
      taskId,
      [
        "No LLM endpoint configured.",
        "",
        "Set `OPENAI_COMPATIBLE_BASE_URL` (for example your LM Studio server) and optionally `OPENAI_COMPATIBLE_DEFAULT_MODEL`.",
      ].join("\n"),
    );

    await logModelCall({
      userId: user.id,
      projectId,
      provider: "none",
      model,
      inputTokens: 0,
      outputTokens: 0,
      costUsd: null,
      latencyMs: null,
      metadata: { reason: "missing_openai_compatible_base_url" },
    });

    revalidateAgents(projectId);
    return;
  }

  const system =
    taskRow.role?.defaultSystemPrompt?.trim() ||
    "You are a helpful assistant for a solo builder. Be concise and actionable.";

  const started = Date.now();
  const result = await adapter.complete({
    model,
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: `Task title: ${taskRow.task.title}\n\nProduce a short draft you would hand to the founder. Markdown bullets are fine.`,
      },
    ],
    temperature: 0.2,
  });

  await appendTaskOutput(user.id, taskId, result.text);

  await logModelCall({
    userId: user.id,
    projectId,
    provider: "openai_compatible",
    model,
    inputTokens: result.inputTokens ?? 0,
    outputTokens: result.outputTokens ?? 0,
    costUsd: null,
    latencyMs: result.latencyMs ?? Date.now() - started,
    metadata: { taskId },
  });

  revalidateAgents(projectId);
}
