import { Skeleton } from "@/components/ui/skeleton";

export default function WorkspaceLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading workspace">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />

        <Skeleton className="h-4 w-full max-w-80" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-4 rounded-lg border bg-card p-6">
            <Skeleton className="h-4 w-28" />

            <Skeleton className="h-8 w-32" />

            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-lg border bg-card p-6">
        <Skeleton className="h-5 w-40" />

        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
