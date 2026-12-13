"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";

import { navigation } from "@/config/navigation";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";

import { MobileSidebar } from "./mobile-sidebar";

export function AppHeader() {
  const pathname = usePathname();

  const currentPage = navigation.find((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <MobileSidebar />

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">
            Workspace
          </span>

          <span
            className="hidden text-muted-foreground sm:inline"
            aria-hidden="true"
          >
            /
          </span>

          <span className="truncate font-medium">
            {currentPage?.title ?? "Overview"}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeSwitcher />

        <Link
          href="/notifications"
          aria-label="View notifications"
          className="inline-flex size-10 items-center justify-center rounded-md border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Bell className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
