"use client";

import { useState } from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { BrandLogo } from "@/components/shared/brand-logo";
import { SidebarNavigation } from "./sidebar-navigation";

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Open navigation"
          className="lg:hidden"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-64 overflow-y-auto border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
      >
        <SheetTitle className="sr-only">Navigation</SheetTitle>

        <SheetDescription className="sr-only">
          Navigate through the OrderFlow workspace.
        </SheetDescription>

        <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-5">
          <BrandLogo />
        </div>

        <div className="p-4">
          <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">
            Workspace
          </p>

          <SidebarNavigation onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
