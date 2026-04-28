import { DocumentEditorForm } from "@/components/workspace/document-editor-form";
import { requireUser } from "@/lib/auth/get-user";
import { getOrCreateDocument } from "@/lib/services/documents";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function BlueprintPage({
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
    "company_blueprint",
    "Company blueprint",
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Company blueprint</h2>
        <p className="text-muted-foreground text-sm">
          Vision, business model, constraints, and non-goals.
        </p>
      </div>
      <DocumentEditorForm
        projectId={projectId}
        section="company_blueprint"
        doc={doc}
        description="Keep it concrete enough that a stranger understands what you are building."
      />
    </div>
  );
}
