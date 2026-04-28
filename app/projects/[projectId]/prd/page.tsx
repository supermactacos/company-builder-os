import { DocumentEditorForm } from "@/components/workspace/document-editor-form";
import { requireUser } from "@/lib/auth/get-user";
import { getOrCreateDocument } from "@/lib/services/documents";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function PrdPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await requireUser();
  const { projectId } = await params;
  const bundle = await getProjectForUser(user.id, projectId);

  if (!bundle) {
    notFound();
  }

  const doc = await getOrCreateDocument(
    user.id,
    bundle.workspace.id,
    "prd",
    "PRD",
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">PRD</h2>
        <p className="text-muted-foreground text-sm">
          Problem, users, scope, milestones, and non-functional requirements.
        </p>
      </div>
      <DocumentEditorForm
        projectId={projectId}
        section="prd"
        doc={doc}
        description="Ship a PRD you can execute against. Link out to research and decisions where helpful."
      />
    </div>
  );
}
