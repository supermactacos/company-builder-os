import { getDb } from "@/lib/db";
import {
  agentRoles,
  agentTasks,
  launchItems,
  projects,
  workspaces,
} from "@/lib/db/schema";
import { slugify, uniqueSlug } from "@/lib/utils/slug";
import { and, desc, eq } from "drizzle-orm";

export async function listProjectsForUser(userId: string) {
  const db = getDb();
  return db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.updatedAt));
}

export async function getProjectForUser(userId: string, projectId: string) {
  const db = getDb();
  const rows = await db
    .select({
      project: projects,
      workspace: workspaces,
    })
    .from(projects)
    .innerJoin(workspaces, eq(workspaces.projectId, projects.id))
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);

  return rows[0] ?? null;
}

export async function touchProjectUpdatedAt(projectId: string) {
  const db = getDb();
  await db
    .update(projects)
    .set({ updatedAt: new Date() })
    .where(eq(projects.id, projectId));
}

export async function createProject(userId: string, name: string) {
  const db = getDb();
  const baseSlug = slugify(name);
  let slug = baseSlug;

  for (let i = 0; i < 24; i++) {
    const clash = await db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.userId, userId), eq(projects.slug, slug)))
      .limit(1);

    if (clash.length === 0) break;
    slug = uniqueSlug(
      baseSlug,
      Math.random().toString(36).slice(2, 8),
    );
  }

  return db.transaction(async (tx) => {
    const [project] = await tx
      .insert(projects)
      .values({
        userId,
        name: name.trim(),
        slug,
        status: "active",
      })
      .returning();

    const [workspace] = await tx
      .insert(workspaces)
      .values({ projectId: project.id })
      .returning();

    const roles = await tx.select().from(agentRoles);
    const roleIdByKey = Object.fromEntries(
      roles.map((r) => [r.key, r.id] as const),
    );

    const starterTasks: { key: string; title: string }[] = [
      {
        key: "research",
        title: "Summarize competitors, substitutes, and positioning gaps",
      },
      {
        key: "product",
        title: "Draft problem statement, users, and scope boundaries",
      },
      {
        key: "engineering",
        title: "Outline technical approach, risks, and milestone 0",
      },
      {
        key: "go_to_market",
        title: "List launch channels and first 10 external actions",
      },
    ];

    for (let i = 0; i < starterTasks.length; i++) {
      const t = starterTasks[i];
      await tx.insert(agentTasks).values({
        workspaceId: workspace.id,
        roleId: roleIdByKey[t.key] ?? null,
        title: t.title,
        sortOrder: i,
      });
    }

    const launchTitles = [
      "Confirm problem and ICP in one paragraph",
      "Ship a minimal landing or waitlist",
      "Instrument baseline metrics",
    ];

    for (let i = 0; i < launchTitles.length; i++) {
      await tx.insert(launchItems).values({
        workspaceId: workspace.id,
        title: launchTitles[i],
        sortOrder: i,
      });
    }

    return { project, workspace };
  });
}

export async function updateProjectDefaultModel(
  userId: string,
  projectId: string,
  defaultModel: string | null,
) {
  const db = getDb();
  const res = await db
    .update(projects)
    .set({ defaultModel, updatedAt: new Date() })
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .returning({ id: projects.id });

  return res[0] ?? null;
}
