import { createDecisionAction } from "@/app/projects/[projectId]/decisions/actions";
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
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth/get-user";
import { listDecisions } from "@/lib/services/decisions";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function DecisionsPage({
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

  const decisions = await listDecisions(user.id, bundle.workspace.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Decision log</h2>
        <p className="text-muted-foreground text-sm">
          Capture what you decided, why, and what you intentionally did not do.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add decision</CardTitle>
          <CardDescription>Short titles keep the log scannable.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createDecisionAction} className="space-y-4">
            <input type="hidden" name="projectId" value={projectId} />
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required placeholder="Use hosted Postgres vs SQLite" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="context">Context</Label>
              <Textarea id="context" name="context" rows={4} placeholder="What was unclear?" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="choice">Choice</Label>
              <Textarea id="choice" name="choice" rows={3} placeholder="What did you pick?" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rationale">Rationale</Label>
              <Textarea id="rationale" name="rationale" rows={4} placeholder="Why this, why now?" />
            </div>
            <Button type="submit">Save decision</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {decisions.length === 0 ? (
            <p className="text-muted-foreground text-sm">No decisions yet.</p>
          ) : (
            <ul className="space-y-4">
              {decisions.map(({ decision }) => (
                <li key={decision.id} className="rounded-md border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium">{decision.title}</h3>
                    <p className="text-muted-foreground text-xs">
                      {decision.decidedAt instanceof Date
                        ? decision.decidedAt.toISOString()
                        : String(decision.decidedAt)}
                    </p>
                  </div>
                  {decision.context.trim().length > 0 ? (
                    <p className="text-muted-foreground mt-2 text-sm whitespace-pre-wrap">
                      <span className="font-medium text-foreground">Context: </span>
                      {decision.context}
                    </p>
                  ) : null}
                  {decision.choice.trim().length > 0 ? (
                    <p className="mt-2 text-sm whitespace-pre-wrap">
                      <span className="font-medium">Choice: </span>
                      {decision.choice}
                    </p>
                  ) : null}
                  {decision.rationale.trim().length > 0 ? (
                    <p className="text-muted-foreground mt-2 text-sm whitespace-pre-wrap">
                      <span className="font-medium text-foreground">Rationale: </span>
                      {decision.rationale}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
