"use server";

import { requireUser } from "@/lib/auth/get-user";
import type { DocumentSection } from "@/lib/db/schema";
import { getProjectForUser } from "@/lib/services/projects";
import { saveDocument } from "@/lib/services/documents";
import { revalidatePath } from "next/cache";

const sectionPath: Record<DocumentSection, string> = {
  idea_intake: "idea",
  company_blueprint: "blueprint",
  prd: "prd",
  model_routing_notes: "routing",
  other: "idea",
};

function revalidateForSection(projectId: string, section: DocumentSection) {
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/${sectionPath[section]}`);
}

export async function saveWorkspaceDocument(
  section: DocumentSection,
  formData: FormData,
) {
  const user = await requireUser();
  const projectId = formData.get("projectId")?.toString();
  const title = formData.get("title")?.toString() ?? "";
  const body = formData.get("body")?.toString() ?? "";

  if (!projectId) {
    throw new Error("Missing project");
  }

  const bundle = await getProjectForUser(user.id, projectId);
  if (!bundle) {
    throw new Error("Project not found");
  }

  await saveDocument(user.id, bundle.workspace.id, section, { title, body });
  revalidateForSection(projectId, section);
}
