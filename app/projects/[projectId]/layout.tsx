import { AppHeader } from "@/components/app-header";
import { WorkspaceNav } from "@/components/workspace/workspace-nav";
import { requireUser } from "@/lib/auth/get-user";
import { getProjectForUser } from "@/lib/services/projects";
import { notFound } from "next/navigation";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const user = await requireUser();
  const { projectId } = await params;
  const bundle = await getProjectForUser(user.id, projectId);

  if (!bundle) {
    notFound();
  }

  return (
    <div className="flex min-h-full flex-col">
      <AppHeader title={bundle.project.name} />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-6 py-8">
        <aside className="hidden w-56 shrink-0 md:block">
          <WorkspaceNav projectId={projectId} />
        </aside>
        <div className="min-w-0 flex-1 space-y-6">
          <div className="md:hidden">
            <WorkspaceNav projectId={projectId} />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
