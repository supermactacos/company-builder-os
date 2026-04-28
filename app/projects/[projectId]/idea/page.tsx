import { DocumentEditorForm } from "@/components/workspace/document-editor-form";
import { requireUser } from "@/lib/auth/get-user";
import { getOrCreateDocument } from "@/lib/services/documents";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function IdeaPage({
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
    "idea_intake",
    "Idea intake",
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Idea intake</h2>
        <p className="text-muted-foreground text-sm">
          Capture the problem, who it is for, and why now.
        </p>
      </div>
      <DocumentEditorForm
        projectId={projectId}
        section="idea_intake"
        doc={doc}
        description="Use bullets or short paragraphs. This doc powers the overview snapshot."
      />
    </div>
  );
}
