import { getDb } from "@/lib/db";
import { decisions, projects, workspaces } from "@/lib/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { touchProjectUpdatedAt } from "@/lib/services/projects";

export async function listDecisions(userId: string, workspaceId: string) {
  const db = getDb();
  return db
    .select({ decision: decisions })
    .from(decisions)
    .innerJoin(workspaces, eq(workspaces.id, decisions.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(eq(decisions.workspaceId, workspaceId), eq(projects.userId, userId)),
    )
    .orderBy(desc(decisions.decidedAt));
}

export async function createDecision(
  userId: string,
  workspaceId: string,
  input: {
    title: string;
    context: string;
    choice: string;
    rationale: string;
  },
) {
  const db = getDb();
  const rows = await db
    .select({ projectId: projects.id })
    .from(workspaces)
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(eq(workspaces.id, workspaceId), eq(projects.userId, userId)),
    )
    .limit(1);

  if (!rows[0]) return null;

  const [created] = await db
    .insert(decisions)
    .values({
      workspaceId,
      title: input.title,
      context: input.context,
      choice: input.choice,
      rationale: input.rationale,
      createdBy: userId,
    })
    .returning();

  await touchProjectUpdatedAt(rows[0].projectId);
  return created;
}
