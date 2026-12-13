import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:p-3 focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <AppSidebar />

      <div className="min-w-0 lg:pl-64">
        <AppHeader />

        <main
          id="main-content"
          className="mx-auto w-full min-w-0 max-w-400 p-4 sm:p-6 xl:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
