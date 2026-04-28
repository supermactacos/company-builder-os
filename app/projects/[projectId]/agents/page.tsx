import { AgentTasksTable } from "@/app/projects/[projectId]/agents/agent-task-row";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { requireUser } from "@/lib/auth/get-user";
import { listAgentTasks, listTaskOutputs } from "@/lib/services/agent-tasks";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function AgentsPage({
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

  const tasks = await listAgentTasks(user.id, bundle.workspace.id);
  const outputs = await Promise.all(
    tasks.map(async ({ task }) => ({
      taskId: task.id,
      taskTitle: task.title,
      lines: await listTaskOutputs(user.id, task.id),
    })),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Agent tasks</h2>
        <p className="text-muted-foreground text-sm">
          Structured roles and outputs. Generation uses the OpenAI-compatible
          adapter when `OPENAI_COMPATIBLE_BASE_URL` is set.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task list</CardTitle>
          <CardDescription>
            Status is manual for v1. Outputs append over time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <AgentTasksTable projectId={projectId} rows={tasks} />

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Recent outputs</h3>
            <div className="space-y-4">
              {outputs.map((group) => (
                <div key={group.taskId} className="space-y-2">
                  <p className="text-sm font-medium">{group.taskTitle}</p>
                  <p className="text-muted-foreground text-xs font-mono">
                    {group.taskId}
                  </p>
                  {group.lines.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No outputs yet.</p>
                  ) : (
                    <ScrollArea className="h-40 rounded-md border p-3">
                      <ul className="space-y-3">
                        {group.lines.map(({ output }) => (
                          <li key={output.id} className="text-sm">
                            <p className="text-muted-foreground text-xs">
                              {output.createdAt instanceof Date
                                ? output.createdAt.toISOString()
                                : String(output.createdAt)}
                            </p>
                            <pre className="mt-1 whitespace-pre-wrap font-mono text-xs">
                              {output.body}
                            </pre>
                          </li>
                        ))}
                      </ul>
                    </ScrollArea>
                  )}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
