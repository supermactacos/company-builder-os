import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireUser } from "@/lib/auth/get-user";
import { listModelCalls, sumCostUsdForProject } from "@/lib/services/model-calls";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function CostsPage({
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

  const calls = await listModelCalls(user.id, projectId);
  const total = await sumCostUsdForProject(user.id, projectId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Cost log</h2>
        <p className="text-muted-foreground text-sm">
          Every generation attempt records a row. Costs are optional until you
          wire pricing.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project total (logged)</CardTitle>
          <CardDescription>
            Sum of `cost_usd` across calls:{" "}
            <span className="text-foreground font-mono">
              {total.toFixed(4)} USD
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {calls.length === 0 ? (
            <p className="text-muted-foreground text-sm">No model calls yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead className="text-right">In</TableHead>
                  <TableHead className="text-right">Out</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {calls.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs">
                      {c.createdAt instanceof Date
                        ? c.createdAt.toISOString()
                        : String(c.createdAt)}
                    </TableCell>
                    <TableCell>{c.provider}</TableCell>
                    <TableCell className="font-mono text-xs">{c.model}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.inputTokens}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.outputTokens}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.costUsd == null ? "—" : String(c.costUsd)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
