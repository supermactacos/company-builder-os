"use server";

import { requireUser } from "@/lib/auth/get-user";
import { createProject } from "@/lib/services/projects";
import { redirect } from "next/navigation";

export type CreateProjectState = { error?: string } | null;

export async function createProjectAction(
  _prev: CreateProjectState,
  formData: FormData,
): Promise<CreateProjectState> {
  const user = await requireUser();
  const name = formData.get("name")?.toString().trim();
  if (!name) {
    return { error: "Project name is required." };
  }

  const { project } = await createProject(user.id, name);
  redirect(`/projects/${project.id}`);
}
