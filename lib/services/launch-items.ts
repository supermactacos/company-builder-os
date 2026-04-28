import { getDb } from "@/lib/db";
import { launchItems, projects, workspaces } from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { touchProjectUpdatedAt } from "@/lib/services/projects";

export async function listLaunchItems(userId: string, workspaceId: string) {
  const db = getDb();
  return db
    .select({ item: launchItems })
    .from(launchItems)
    .innerJoin(workspaces, eq(workspaces.id, launchItems.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(
      and(eq(launchItems.workspaceId, workspaceId), eq(projects.userId, userId)),
    )
    .orderBy(asc(launchItems.sortOrder), asc(launchItems.createdAt));
}

export async function setLaunchItemDone(
  userId: string,
  itemId: string,
  done: boolean,
) {
  const db = getDb();
  const rows = await db
    .select({ projectId: projects.id })
    .from(launchItems)
    .innerJoin(workspaces, eq(workspaces.id, launchItems.workspaceId))
    .innerJoin(projects, eq(projects.id, workspaces.projectId))
    .where(and(eq(launchItems.id, itemId), eq(projects.userId, userId)))
    .limit(1);

  if (!rows[0]) return null;

  await db.update(launchItems).set({ done }).where(eq(launchItems.id, itemId));
  await touchProjectUpdatedAt(rows[0].projectId);
  return { ok: true as const };
}
