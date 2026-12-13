import Link from "next/link";

import { productRepository } from "@/features/products/product.repository";
import { CreateOrderForm } from "@/features/orders/components/create-order-form";

import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";

export default async function NewOrderPage() {
  const products = await productRepository.findAll();

  const availableProducts = products.filter((product) => product.stock > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create order"
        description="Select products and enter customer information."
        action={
          <Link
            href="/orders"
            className={buttonVariants({
              variant: "outline",
            })}
          >
            Back to orders
          </Link>
        }
      />

      {availableProducts.length === 0 ? (
        <EmptyState
          title="No available products"
          description="Products must have available stock before creating an order."
        />
      ) : (
        <CreateOrderForm
          products={availableProducts.map(
            ({ id, name, priceCents, stock }) => ({
              id,
              name,
              priceCents,
              stock,
            }),
          )}
        />
      )}
    </div>
  );
}
