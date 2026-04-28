import { DocumentEditorForm } from "@/components/workspace/document-editor-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/get-user";
import { getOrCreateDocument } from "@/lib/services/documents";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function ProjectOverviewPage({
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

  const idea = await getOrCreateDocument(
    user.id,
    bundle.workspace.id,
    "idea_intake",
    "Idea intake",
  );

  const preview = idea.body.trim().slice(0, 360);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold tracking-tight">Overview</h2>
        <Badge variant="secondary">{bundle.project.status}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Idea snapshot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {preview.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nothing captured yet. Add detail in{" "}
              <a className="underline" href={`/projects/${projectId}/idea`}>
                Idea intake
              </a>
              .
            </p>
          ) : (
            <p className="text-muted-foreground whitespace-pre-wrap text-sm">
              {preview}
              {idea.body.length > preview.length ? "…" : ""}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick capture</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentEditorForm
            projectId={projectId}
            section="idea_intake"
            doc={idea}
            description="Lightweight edits from the overview. Full page lives under Idea intake."
          />
        </CardContent>
      </Card>
    </div>
  );
}
