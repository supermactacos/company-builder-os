"use server";

import { requireUser } from "@/lib/auth/get-user";
import { createDecision } from "@/lib/services/decisions";
import { getProjectForUser } from "@/lib/services/projects";
import { revalidatePath } from "next/cache";

export async function createDecisionAction(formData: FormData) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const title = formData.get("title")?.toString().trim();
  const context = formData.get("context")?.toString() ?? "";
  const choice = formData.get("choice")?.toString() ?? "";
  const rationale = formData.get("rationale")?.toString() ?? "";

  if (!projectId || !title) {
    throw new Error("Missing required fields");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  await createDecision(user.id, bundle.workspace.id, {
    title,
    context,
    choice,
    rationale,
  });

  revalidatePath(`/projects/${projectId}/decisions`);
}
