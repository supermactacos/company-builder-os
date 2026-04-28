import { getDb } from "@/lib/db";
import { modelCalls, projects } from "@/lib/db/schema";
import { and, desc, eq, sum } from "drizzle-orm";

export async function listModelCalls(userId: string, projectId: string) {
  const db = getDb();
  return db
    .select({
      id: modelCalls.id,
      provider: modelCalls.provider,
      model: modelCalls.model,
      inputTokens: modelCalls.inputTokens,
      outputTokens: modelCalls.outputTokens,
      costUsd: modelCalls.costUsd,
      latencyMs: modelCalls.latencyMs,
      metadata: modelCalls.metadata,
      createdAt: modelCalls.createdAt,
    })
    .from(modelCalls)
    .innerJoin(projects, eq(projects.id, modelCalls.projectId))
    .where(
      and(eq(modelCalls.projectId, projectId), eq(projects.userId, userId)),
    )
    .orderBy(desc(modelCalls.createdAt));
}

export async function logModelCall(input: {
  userId: string;
  projectId: string;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd?: string | null;
  latencyMs?: number | null;
  metadata?: Record<string, unknown>;
}) {
  const db = getDb();
  const owned = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, input.projectId), eq(projects.userId, input.userId)))
    .limit(1);

  if (!owned[0]) return null;

  const [row] = await db
    .insert(modelCalls)
    .values({
      userId: input.userId,
      projectId: input.projectId,
      provider: input.provider,
      model: input.model,
      inputTokens: input.inputTokens,
      outputTokens: input.outputTokens,
      costUsd: input.costUsd ?? null,
      latencyMs: input.latencyMs ?? null,
      metadata: input.metadata ?? {},
    })
    .returning();

  return row;
}

export async function sumCostUsdForProject(userId: string, projectId: string) {
  const db = getDb();
  const [row] = await db
    .select({ total: sum(modelCalls.costUsd) })
    .from(modelCalls)
    .innerJoin(projects, eq(projects.id, modelCalls.projectId))
    .where(
      and(eq(modelCalls.projectId, projectId), eq(projects.userId, userId)),
    );

  const raw = row?.total;
  if (raw == null) return 0;
  return Number(raw);
}
