import { DocumentEditorForm } from "@/components/workspace/document-editor-form";
import { updateDefaultModelAction } from "@/app/projects/[projectId]/routing/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth/get-user";
import { getOrCreateDocument } from "@/lib/services/documents";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function RoutingPage({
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
    "model_routing_notes",
    "Model routing notes",
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Model routing</h2>
        <p className="text-muted-foreground text-sm">
          Notes on providers, fallbacks, evals, and cost controls.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Default model for this project</CardTitle>
          <CardDescription>
            Used when generating task drafts via the OpenAI-compatible adapter
            (for example LM Studio).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateDefaultModelAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <input type="hidden" name="projectId" value={projectId} />
            <div className="grid w-full max-w-md gap-2">
              <Label htmlFor="defaultModel">Model id</Label>
              <Input
                id="defaultModel"
                name="defaultModel"
                placeholder="gpt-4.1-mini or local-model"
                defaultValue={bundle.project.defaultModel ?? ""}
              />
            </div>
            <Button type="submit">Save default</Button>
          </form>
        </CardContent>
      </Card>

      <DocumentEditorForm
        projectId={projectId}
        section="model_routing_notes"
        doc={doc}
        description="Document routing rules, safety boundaries, and when to escalate to a bigger model."
      />
    </div>
  );
}
