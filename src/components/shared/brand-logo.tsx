import Link from "next/link";
import { Package } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="OrderFlow home"
      className={cn("inline-flex items-center gap-3 rounded-md", className)}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <Package className="size-5" aria-hidden="true" />
      </span>

      <span className="text-lg font-semibold tracking-tight">OrderFlow</span>
    </Link>
  );
}
