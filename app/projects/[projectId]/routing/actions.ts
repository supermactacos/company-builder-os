"use server";

import { requireUser } from "@/lib/auth/get-user";
import { getProjectForUser, updateProjectDefaultModel } from "@/lib/services/projects";
import { revalidatePath } from "next/cache";

export async function updateDefaultModelAction(formData: FormData) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const defaultModel = formData.get("defaultModel")?.toString().trim();

  if (!projectId) {
    throw new Error("Missing project");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  await updateProjectDefaultModel(
    user.id,
    projectId,
    defaultModel && defaultModel.length > 0 ? defaultModel : null,
  );

  revalidatePath(`/projects/${projectId}/routing`);
}
