import Link from "next/link";
import { Plus } from "lucide-react";

import { orderRepository } from "@/features/orders/order.repository";
import { OrdersTable } from "@/features/orders/components/orders-table";

import { PageHeader } from "@/components/shared/page-header";
import { RefreshButton } from "@/components/shared/refresh-button";
import { buttonVariants } from "@/components/ui/button";

export default async function OrdersPage() {
  const orders = await orderRepository.findAll();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Manage and track your order processing lifecycle."
        action={
          <>
            <RefreshButton />

            <Link href="/orders/new" className={buttonVariants()}>
              <Plus className="size-4" />
              New order
            </Link>
          </>
        }
      />

      <OrdersTable orders={orders} />
    </div>
  );
}
