import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
      label: "Total Orders",
      value: stats.totalOrders,
    },
    {
      label: "Total Revenue",
      value: `$${(stats.revenueCents / 100).toFixed(2)}`,
    },
    {
      label: "Awaiting Payment",
      value: stats.awaitingPayment,
    },
    {
      label: "Completed Orders",
      value: stats.completedOrders,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.label}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-2xl font-semibold tracking-tight">
              {card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
