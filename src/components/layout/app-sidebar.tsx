import { BrandLogo } from "@/components/shared/brand-logo";
import { SidebarNavigation } from "./sidebar-navigation";

export function AppSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-5">
        <BrandLogo />
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">
          Workspace
        </p>

        <SidebarNavigation />
      </div>

      <footer className="border-t border-sidebar-border p-5">
        <p className="text-sm font-medium">OrderFlow V1</p>

        <p className="mt-1 text-xs text-sidebar-foreground/70">
          Workflow Management
        </p>
      </footer>
    </aside>
  );
}
