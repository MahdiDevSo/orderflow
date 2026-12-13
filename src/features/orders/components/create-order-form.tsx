"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { formatCurrency } from "@/lib/format";

type Product = {
  id: string;
  name: string;
  priceCents: number;
  stock: number;
};

type OrderItem = {
  key: number;
  productId: string;
  quantity: number;
};

export function CreateOrderForm({ products }: { products: Product[] }) {
  const router = useRouter();

  const [email, setEmail] = useState("");

  const [items, setItems] = useState<OrderItem[]>([
    {
      key: 0,
      productId: "",
      quantity: 1,
    },
  ]);

  const [nextKey, setNextKey] = useState(1);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [created, setCreated] = useState(false);

  const productMap = new Map(products.map((product) => [product.id, product]));

  const totalCents = items.reduce((total, item) => {
    const product = productMap.get(item.productId);

    return (
      total +
      (product?.priceCents ?? 0) *
        (Number.isFinite(item.quantity) ? item.quantity : 0)
    );
  }, 0);

  function updateItem(
    key: number,
    changes: Partial<Pick<OrderItem, "productId" | "quantity">>,
  ) {
    setItems((current) =>
      current.map((item) =>
        item.key === key ? { ...item, ...changes } : item,
      ),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending || created) return;

    setError("");
    setNotice("");

    const productIds = items.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      setError("Duplicate products are not allowed.");
      return;
    }

    const invalidItem = items.some((item) => {
      const product = productMap.get(item.productId);

      return (
        !product ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 100 ||
        item.quantity > product.stock
      );
    });

    if (invalidItem) {
      setError("Select valid products and available quantities.");
      return;
    }

    setPending(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerEmail: email,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create order");
      }

      setCreated(true);

      if (result.eventPublished === false) {
        setNotice(
          "Order created, but workflow delivery was not confirmed. Do not submit it again.",
        );
        return;
      }

      router.push("/orders");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-6 xl:grid-cols-[1fr_320px]"
    >
      <Card>
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <fieldset disabled={pending || created} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="customerEmail">Customer email</Label>

              <Input
                id="customerEmail"
                type="email"
                maxLength={255}
                value={email}
                required
                placeholder="customer@example.com"
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <section className="space-y-4">
              <h2 className="section-title">Products</h2>

              {items.map((item) => {
                const product = productMap.get(item.productId);

                return (
                  <div
                    key={item.key}
                    className="space-y-3 rounded-lg border p-4"
                  >
                    <div className="flex items-end gap-2">
                      <div className="min-w-0 flex-1 space-y-2">
                        <Label htmlFor={`product-${item.key}`}>Product</Label>

                        <select
                          id={`product-${item.key}`}
                          required
                          value={item.productId}
                          onChange={(event) =>
                            updateItem(item.key, {
                              productId: event.target.value,
                              quantity: 1,
                            })
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                          <option value="">Select a product</option>

                          {products.map((product) => (
                            <option
                              key={product.id}
                              value={product.id}
                              disabled={
                                product.stock === 0 ||
                                items.some(
                                  (other) =>
                                    other.key !== item.key &&
                                    other.productId === product.id,
                                )
                              }
                            >
                              {product.name} (
                              {formatCurrency(product.priceCents)})
                            </option>
                          ))}
                        </select>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Remove product"
                        disabled={items.length === 1}
                        onClick={() =>
                          setItems((current) =>
                            current.filter((row) => row.key !== item.key),
                          )
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`quantity-${item.key}`}>Quantity</Label>

                      <Input
                        id={`quantity-${item.key}`}
                        type="number"
                        required
                        min={1}
                        max={Math.min(product?.stock ?? 100, 100)}
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(item.key, {
                            quantity: Number(event.target.value),
                          })
                        }
                      />

                      <p className="text-xs text-muted-foreground">
                        {product
                          ? `${product.stock} available`
                          : "Select a product first"}
                      </p>
                    </div>
                  </div>
                );
              })}

              <Button
                type="button"
                variant="outline"
                disabled={
                  items.length >= 20 ||
                  items.length >=
                    products.filter((product) => product.stock > 0).length
                }
                onClick={() => {
                  setItems((current) => [
                    ...current,
                    {
                      key: nextKey,
                      productId: "",
                      quantity: 1,
                    },
                  ]);

                  setNextKey((key) => key + 1);
                }}
              >
                <Plus className="size-4" />
                Add product
              </Button>
            </section>
          </fieldset>

          {error && (
            <p
              role="alert"
              className="rounded-md bg-destructive-soft p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          {notice && (
            <p
              role="status"
              className="rounded-md bg-warning-soft p-3 text-sm text-warning"
            >
              {notice}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="xl:sticky xl:top-24">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Product lines</span>

            <span>{items.length}</span>
          </div>

          <div className="flex justify-between border-t pt-4">
            <span className="font-medium">Estimated total</span>

            <span className="text-xl font-semibold tabular-nums">
              {formatCurrency(totalCents)}
            </span>
          </div>

          <p className="text-xs text-muted-foreground">
            Final prices and stock availability are verified by the server.
          </p>

          <Button
            type="submit"
            className="w-full"
            disabled={pending || created}
          >
            {pending
              ? "Creating order..."
              : created
                ? "Order created"
                : "Create order"}
          </Button>

          {created && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => router.push("/orders")}
            >
              View orders
            </Button>
          )}
        </CardContent>
      </Card>
    </form>
  );
}
