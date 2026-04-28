import { toggleLaunchItemAction } from "@/app/projects/[projectId]/launch/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/lib/auth/get-user";
import { listLaunchItems } from "@/lib/services/launch-items";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function LaunchPage({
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

  const items = await listLaunchItems(user.id, bundle.workspace.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Launch checklist</h2>
        <p className="text-muted-foreground text-sm">
          Keep launch steps separate from agent research tasks.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
          <CardDescription>Mark items done as you ship.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">No launch items yet.</p>
          ) : (
            <ul className="space-y-2">
              {items.map(({ item }) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border px-3 py-2"
                >
                  <span className={item.done ? "text-muted-foreground line-through" : ""}>
                    {item.title}
                  </span>
                  <form action={toggleLaunchItemAction}>
                    <input type="hidden" name="projectId" value={projectId} />
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="done" value={item.done ? "false" : "true"} />
                    <Button size="sm" variant="outline" type="submit">
                      {item.done ? "Mark not done" : "Mark done"}
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
