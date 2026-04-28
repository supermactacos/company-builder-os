import { getDb } from "@/lib/db";
import type { DocumentSection } from "@/lib/db/schema";
import { documents, projects, workspaces } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { touchProjectUpdatedAt } from "@/lib/services/projects";

export async function getDocument(
  userId: string,
  workspaceId: string,
  section: DocumentSection,
) {
  const db = getDb();
  const rows = await db
    .select({ document: documents })
    .from(documents)
    .innerJoin(workspaces, eq(workspaces.id, documents.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(
        eq(documents.workspaceId, workspaceId),
        eq(documents.section, section),
        eq(projects.userId, userId),
      ),
    )
    .limit(1);

  return rows[0]?.document ?? null;
}

export async function getOrCreateDocument(
  userId: string,
  workspaceId: string,
  section: DocumentSection,
  titleFallback: string,
) {
  const existing = await getDocument(userId, workspaceId, section);
  if (existing) return existing;

  const db = getDb();
  const access = await db
    .select({ projectId: projects.id })
    .from(workspaces)
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(eq(workspaces.id, workspaceId), eq(projects.userId, userId)),
    )
    .limit(1);

  if (!access[0]) {
    throw new Error("Workspace not found");
  }

  const [created] = await db
    .insert(documents)
    .values({
      workspaceId,
      section,
      title: titleFallback,
      body: "",
    })
    .returning();

  await touchProjectUpdatedAt(access[0].projectId);
  return created;
}

export async function saveDocument(
  userId: string,
  workspaceId: string,
  section: DocumentSection,
  input: { title: string; body: string },
) {
  const db = getDb();
  const access = await db
    .select({ projectId: projects.id })
    .from(workspaces)
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(eq(workspaces.id, workspaceId), eq(projects.userId, userId)),
    )
    .limit(1);

  if (!access[0]) {
    throw new Error("Workspace not found");
  }

  const existing = await getDocument(userId, workspaceId, section);

  if (existing) {
    const [updated] = await db
      .update(documents)
      .set({
        title: input.title,
        body: input.body,
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(documents.id, existing.id))
      .returning();

    await touchProjectUpdatedAt(access[0].projectId);
    return updated;
  }

  const [created] = await db
    .insert(documents)
    .values({
      workspaceId,
      section,
      title: input.title,
      body: input.body,
    })
    .returning();

  await touchProjectUpdatedAt(access[0].projectId);
  return created;
}
