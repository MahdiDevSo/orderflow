import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="max-w-sm space-y-4 text-center">
        <p className="text-5xl font-semibold text-primary">404</p>

        <h1 className="page-title">Page not found</h1>

        <p className="text-description">The requested page does not exist.</p>

        <Link href="/" className={buttonVariants()}>
          Back to overview
        </Link>
      </div>
    </main>
  );
}
