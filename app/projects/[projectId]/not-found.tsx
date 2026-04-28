import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Project not found</h1>
      <p className="text-muted-foreground text-sm">
        It may have been deleted, or you may not have access.
      </p>
      <Link href="/dashboard" className="text-sm underline">
        Back to projects
      </Link>
    </div>
  );
}
