import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  PENDING: "bg-muted text-muted-foreground",

  PROCESSING: "bg-info-soft text-info",

  AWAITING_PAYMENT: "bg-warning-soft text-warning",

  COMPLETED: "bg-success-soft text-success",

  APPROVED: "bg-success-soft text-success",

  FAILED: "bg-destructive-soft text-destructive",

  REJECTED: "bg-destructive-soft text-destructive",

  EXPIRED: "bg-muted text-muted-foreground",

  CANCELLED: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium",
        statusStyles[status] ?? "bg-muted text-muted-foreground",
      )}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
