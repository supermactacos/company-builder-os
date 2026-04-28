import { getDb } from "@/lib/db";
import { agentRoles, agentTasks, projects, taskOutputs, workspaces } from "@/lib/db/schema";
import type { AgentTaskStatus } from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { touchProjectUpdatedAt } from "@/lib/services/projects";

export async function getAgentTask(userId: string, taskId: string) {
  const db = getDb();
  const rows = await db
    .select({
      task: agentTasks,
      role: agentRoles,
      projectId: projects.id,
      workspaceId: workspaces.id,
    })
    .from(agentTasks)
    .leftJoin(agentRoles, eq(agentRoles.id, agentTasks.roleId))
    .innerJoin(workspaces, eq(workspaces.id, agentTasks.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(and(eq(agentTasks.id, taskId), eq(projects.userId, userId)))
    .limit(1);

  return rows[0] ?? null;
}

export async function listAgentTasks(userId: string, workspaceId: string) {
  const db = getDb();
  return db
    .select({
      task: agentTasks,
      role: agentRoles,
    })
    .from(agentTasks)
    .leftJoin(agentRoles, eq(agentRoles.id, agentTasks.roleId))
    .innerJoin(workspaces, eq(workspaces.id, agentTasks.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(eq(agentTasks.workspaceId, workspaceId), eq(projects.userId, userId)),
    )
    .orderBy(asc(agentTasks.sortOrder), asc(agentTasks.createdAt));
}

export async function updateAgentTaskStatus(
  userId: string,
  taskId: string,
  status: AgentTaskStatus,
) {
  const db = getDb();
  const rows = await db
    .select({ projectId: projects.id })
    .from(agentTasks)
    .innerJoin(workspaces, eq(workspaces.id, agentTasks.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(and(eq(agentTasks.id, taskId), eq(projects.userId, userId)))
    .limit(1);

  if (!rows[0]) return null;

  await db
    .update(agentTasks)
    .set({ status })
    .where(eq(agentTasks.id, taskId));

  await touchProjectUpdatedAt(rows[0].projectId);
  return { ok: true as const };
}

export async function appendTaskOutput(
  userId: string,
  taskId: string,
  body: string,
) {
  const db = getDb();
  const rows = await db
    .select({ projectId: projects.id })
    .from(agentTasks)
    .innerJoin(workspaces, eq(workspaces.id, agentTasks.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(and(eq(agentTasks.id, taskId), eq(projects.userId, userId)))
    .limit(1);

  if (!rows[0]) return null;

  await db.insert(taskOutputs).values({ agentTaskId: taskId, body });
  await touchProjectUpdatedAt(rows[0].projectId);
  return { ok: true as const };
}

export async function listTaskOutputs(userId: string, taskId: string) {
  const db = getDb();
  return db
    .select({ output: taskOutputs })
    .from(taskOutputs)
    .innerJoin(agentTasks, eq(agentTasks.id, taskOutputs.agentTaskId))
    .innerJoin(workspaces, eq(workspaces.id, agentTasks.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(and(eq(taskOutputs.agentTaskId, taskId), eq(projects.userId, userId)))
    .orderBy(asc(taskOutputs.createdAt));
}
