import {
  appendPlaceholderOutputAction,
  generateAgentDraftAction,
  setAgentTaskStatusAction,
} from "@/app/projects/[projectId]/agents/actions";
import type { agentRoles, agentTasks } from "@/lib/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { InferSelectModel } from "drizzle-orm";

type Task = InferSelectModel<typeof agentTasks>;
type Role = InferSelectModel<typeof agentRoles> | null;

export function AgentTaskRow({
  projectId,
  task,
  role,
}: {
  projectId: string;
  task: Task;
  role: Role;
}) {
  return (
    <TableRow>
      <TableCell className="align-top">
        <div className="space-y-1">
          <div className="font-medium">{task.title}</div>
          <div className="text-muted-foreground text-xs">
            {role?.name ?? "Unassigned role"}
          </div>
        </div>
      </TableCell>
      <TableCell className="align-top">
        <Badge variant={task.status === "done" ? "default" : "secondary"}>
          {task.status}
        </Badge>
      </TableCell>
      <TableCell className="align-top">
        <div className="flex flex-col gap-2">
          <form action={setAgentTaskStatusAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="projectId" value={projectId} />
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="todo" />
            <Button size="sm" variant="outline" type="submit">
              Todo
            </Button>
          </form>
          <form action={setAgentTaskStatusAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="projectId" value={projectId} />
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="doing" />
            <Button size="sm" variant="outline" type="submit">
              Doing
            </Button>
          </form>
          <form action={setAgentTaskStatusAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="projectId" value={projectId} />
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="done" />
            <Button size="sm" variant="outline" type="submit">
              Done
            </Button>
          </form>
        </div>
      </TableCell>
      <TableCell className="align-top">
        <div className="flex flex-col gap-2">
          <form action={appendPlaceholderOutputAction}>
            <input type="hidden" name="projectId" value={projectId} />
            <input type="hidden" name="taskId" value={task.id} />
            <Button size="sm" variant="secondary" type="submit">
              Add placeholder output
            </Button>
          </form>
          <form action={generateAgentDraftAction}>
            <input type="hidden" name="projectId" value={projectId} />
            <input type="hidden" name="taskId" value={task.id} />
            <Button size="sm" type="submit">
              Generate draft
            </Button>
          </form>
        </div>
      </TableCell>
    </TableRow>
  );
}

export function AgentTasksTable({
  projectId,
  rows,
}: {
  projectId: string;
  rows: { task: Task; role: Role }[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Task</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Workflow</TableHead>
          <TableHead>Outputs</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ task, role }) => (
          <AgentTaskRow key={task.id} projectId={projectId} task={task} role={role} />
        ))}
      </TableBody>
    </Table>
  );
}
