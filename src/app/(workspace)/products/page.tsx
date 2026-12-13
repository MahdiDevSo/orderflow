import { productRepository } from "@/features/products/product.repository";

import { PageHeader } from "@/components/shared/page-header";
import { RefreshButton } from "@/components/shared/refresh-button";
import { EmptyState } from "@/components/shared/empty-state";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function ProductsPage() {
  const products = await productRepository.findAll();

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0,
  );

  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock <= 5,
  ).length;

  const outOfStock = products.filter((product) => product.stock === 0).length;

  const stats = [
    {
      label: "Total Products",
      value: products.length,
    },
    {
      label: "Available Units",
      value: totalStock,
    },
    {
      label: "Low Stock",
      value: lowStock,
    },
    {
      label: "Out of Stock",
      value: outOfStock,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products & Inventory"
        description="Monitor available products and stock levels."
        action={<RefreshButton />}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="space-y-2 p-6">
              <p className="text-sm text-muted-foreground">{stat.label}</p>

              <p className="metric-value">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Product Inventory</CardTitle>
        </CardHeader>

        <CardContent>
          {products.length === 0 ? (
            <EmptyState
              title="No products"
              description="Seed or add products to populate inventory."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Availability</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">
                        {product.name}
                      </TableCell>

                      <TableCell className="font-mono text-xs">
                        {product.sku}
                      </TableCell>

                      <TableCell className="tabular-nums">
                        {formatCurrency(product.priceCents)}
                      </TableCell>

                      <TableCell>{product.stock}</TableCell>

                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium",
                            product.stock === 0
                              ? "bg-destructive-soft text-destructive"
                              : product.stock <= 5
                                ? "bg-warning-soft text-warning"
                                : "bg-success-soft text-success",
                          )}
                        >
                          {product.stock === 0
                            ? "Out of stock"
                            : product.stock <= 5
                              ? "Low stock"
                              : "In stock"}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
