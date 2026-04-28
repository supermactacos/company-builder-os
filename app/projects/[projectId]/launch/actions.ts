"use server";

import { requireUser } from "@/lib/auth/get-user";
import { getProjectForUser } from "@/lib/services/projects";
import { setLaunchItemDone } from "@/lib/services/launch-items";
import { revalidatePath } from "next/cache";

export async function toggleLaunchItemAction(formData: FormData) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const itemId = formData.get("itemId")?.toString();
  const nextDone = formData.get("done")?.toString() === "true";

  if (!projectId || !itemId) {
    throw new Error("Missing fields");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  await setLaunchItemDone(user.id, itemId, nextDone);
  revalidatePath(`/projects/${projectId}/launch`);
}
