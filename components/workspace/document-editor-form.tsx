import { saveWorkspaceDocument } from "@/app/projects/[projectId]/documents/actions";
import type { DocumentSection } from "@/lib/db/schema";
import { documents } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { InferSelectModel } from "drizzle-orm";

type Doc = InferSelectModel<typeof documents>;

export function DocumentEditorForm({
  projectId,
  section,
  doc,
  description,
}: {
  projectId: string;
  section: DocumentSection;
  doc: Doc;
  description: string;
}) {
  const action = saveWorkspaceDocument.bind(null, section);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="projectId" value={projectId} />
      <p className="text-muted-foreground text-sm">{description}</p>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={doc.title} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Notes</Label>
        <Textarea
          id="body"
          name="body"
          defaultValue={doc.body}
          rows={18}
          className="font-mono text-sm"
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button type="submit">Save</Button>
        <p className="text-muted-foreground text-xs">
          Version {doc.version} · Last saved{" "}
          {doc.updatedAt instanceof Date
            ? doc.updatedAt.toISOString()
            : String(doc.updatedAt)}
        </p>
      </div>
    </form>
  );
}
