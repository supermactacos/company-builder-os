import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export function AppHeader({ title }: { title: string }) {
  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 border-b backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-foreground text-sm font-medium"
          >
            Company Builder OS
          </Link>
          <Separator orientation="vertical" className="hidden h-6 sm:block" />
          <h1 className="truncate text-sm font-semibold sm:text-base">{title}</h1>
        </div>
        <form action="/auth/sign-out" method="post">
          <Button type="submit" variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
