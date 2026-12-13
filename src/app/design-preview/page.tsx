import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DesignPreviewPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 p-4 sm:p-8">
      <header className="space-y-2">
        <p className="text-metadata">OrderFlow Design System</p>

        <h1 className="page-title">Deep Sea Blue</h1>

        <p className="text-description">
          Official brand colors, typography and UI tokens.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Example dashboard metric</CardDescription>
          </CardHeader>

          <CardContent>
            <p className="metric-value">$2,450.00</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Total Orders</CardTitle>
            <CardDescription>Example order metric</CardDescription>
          </CardHeader>

          <CardContent>
            <p className="metric-value">128</p>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Button Variants</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-wrap gap-3">
          <Button className="hover:bg-primary-hover">Create Order</Button>

          <Button variant="secondary">Secondary</Button>

          <Button variant="outline">View Details</Button>

          <Button variant="destructive">Cancel Order</Button>

          <Button disabled>Processing</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Semantic Colors</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-wrap gap-3">
          <span className="rounded-md bg-success-soft px-3 py-1 text-sm font-medium text-success">
            Completed
          </span>

          <span className="rounded-md bg-warning-soft px-3 py-1 text-sm font-medium text-warning">
            Awaiting Payment
          </span>

          <span className="rounded-md bg-info-soft px-3 py-1 text-sm font-medium text-info">
            Processing
          </span>

          <span className="rounded-md bg-destructive-soft px-3 py-1 text-sm font-medium text-destructive">
            Failed
          </span>

          <span className="rounded-md bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
            Expired
          </span>
        </CardContent>
      </Card>
    </main>
  );
}
