import { createProjectAction } from "@/app/dashboard/actions";
import { CreateProjectForm } from "@/app/dashboard/create-project-form";
import { AppHeader } from "@/components/app-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/lib/auth/get-user";
import { listProjectsForUser } from "@/lib/services/projects";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await requireUser();
  const projectRows = await listProjectsForUser(user.id);

  return (
    <div className="flex min-h-full flex-col">
      <AppHeader title="Projects" />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-8">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">Your workspaces</h2>
          <p className="text-muted-foreground text-sm">
            Each project has one workspace with PRDs, decisions, tasks, and
            launch tracking.
          </p>
        </div>

        <CreateProjectForm action={createProjectAction} />

        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
            <CardDescription>Open a workspace to continue building.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {projectRows.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No projects yet. Create one above to get started.
              </p>
            ) : (
              <ul className="divide-y rounded-md border">
                {projectRows.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/projects/${p.id}`}
                      className="hover:bg-accent/40 flex flex-col gap-1 px-4 py-3 transition-colors"
                    >
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {p.status} · {p.slug}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
