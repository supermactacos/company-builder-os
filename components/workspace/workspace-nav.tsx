"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "", label: "Overview" },
  { href: "/idea", label: "Idea intake" },
  { href: "/blueprint", label: "Company blueprint" },
  { href: "/prd", label: "PRD" },
  { href: "/agents", label: "Agent tasks" },
  { href: "/decisions", label: "Decision log" },
  { href: "/routing", label: "Model routing" },
  { href: "/costs", label: "Cost log" },
  { href: "/launch", label: "Launch checklist" },
] as const;

export function WorkspaceNav({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;

  return (
    <nav className="flex flex-col gap-1">
      {links.map((l) => {
        const href = `${base}${l.href}`;
        const active =
          l.href === ""
            ? pathname === base || pathname === `${base}/`
            : pathname.startsWith(`${base}${l.href}`);

        return (
          <Link
            key={l.href || "overview"}
            href={href}
            className={cn(
              "hover:bg-accent rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-accent text-accent-foreground font-medium"
                : "text-muted-foreground",
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
