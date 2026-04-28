"use client";

import type { CreateProjectState } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState } from "react";

export function CreateProjectForm({
  action,
}: {
  action: (prev: CreateProjectState, data: FormData) => Promise<CreateProjectState>;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="grid w-full max-w-md gap-2">
        <Label htmlFor="name">New project</Label>
        <Input id="name" name="name" placeholder="Acme analytics" required />
        {state?.error ? (
          <p className="text-destructive text-sm" role="alert">
            {state.error}
          </p>
        ) : null}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create workspace"}
      </Button>
    </form>
  );
}
