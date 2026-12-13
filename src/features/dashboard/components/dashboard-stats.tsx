import { Wallet, ShoppingCart, CircleCheck, Clock } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { formatCurrency } from "@/lib/format";

type DashboardStatsProps = {
  stats: {
    totalOrders: number;
    completedOrders: number;
    awaitingPayment: number;
    revenueCents: number;
  };
};

export function DashboardStats({ stats }: DashboardStatsProps) {
  const cards = [
    {
      label: "Total Revenue",
      value: formatCurrency(stats.revenueCents),
      description: "Completed order value",
      icon: Wallet,
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      description: "All recorded orders",
      icon: ShoppingCart,
    },
    {
      label: "Completed Orders",
      value: stats.completedOrders,
      description: "Successfully processed",
      icon: CircleCheck,
    },
    {
      label: "Awaiting Payment",
      value: stats.awaitingPayment,
      description: "Pending approval",
      icon: Clock,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Card key={card.label} className="shadow-card">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </p>

                <span className="rounded-lg bg-accent p-2 text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>

              <div className="space-y-1">
                <p className="metric-value">{card.value}</p>

                <p className="text-xs text-muted-foreground">
                  {card.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
