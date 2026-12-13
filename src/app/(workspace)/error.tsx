"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function WorkspaceError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-destructive-soft text-destructive">
          <AlertCircle className="size-6" aria-hidden="true" />
        </div>

        <h1 className="section-title">Something went wrong</h1>

        <p className="text-description">
          We could not load this page. Please try again.
        </p>

        <Button onClick={reset}>
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </div>
    </div>
  );
}
