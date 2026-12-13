import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center">
      <span className="rounded-lg bg-muted p-3">
        <Inbox className="size-6 text-muted-foreground" aria-hidden="true" />
      </span>

      <h2 className="text-sm font-semibold">{title}</h2>

      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>

      {action}
    </div>
  );
}
