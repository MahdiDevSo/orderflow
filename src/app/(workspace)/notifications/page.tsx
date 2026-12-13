import { CircleCheck, Clock } from "lucide-react";

import { notificationService } from "@/features/notifications/notification.service";

import { PageHeader } from "@/components/shared/page-header";
import { RefreshButton } from "@/components/shared/refresh-button";
import { EmptyState } from "@/components/shared/empty-state";

import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function NotificationsPage() {
  const notifications = await notificationService.findRecent();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Review the ten most recent order confirmations and payment reminders."
        action={<RefreshButton />}
      />

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="Order activity and payment reminders will appear here."
        />
      ) : (
        <Card className="gap-0 divide-y py-0">
          {notifications.map((notification) => {
            const completed = notification.type === "ORDER_COMPLETED";

            const Icon = completed ? CircleCheck : Clock;

            return (
              <article
                key={notification.id}
                className="flex items-start gap-4 p-4 sm:p-6"
              >
                <span
                  className={cn(
                    "rounded-lg p-3",
                    completed
                      ? "bg-success-soft text-success"
                      : "bg-warning-soft text-warning",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="text-sm font-semibold">
                    {completed ? "Order completed" : "Payment reminder"}
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    {notification.message}
                  </p>

                  <p className="text-metadata">
                    {formatDate(notification.createdAt)}
                  </p>
                </div>
              </article>
            );
          })}
        </Card>
      )}
    </div>
  );
}
