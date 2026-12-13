"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import type { orders } from "@/db/schema";

import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { formatCurrency, formatDate } from "@/lib/format";

type Order = typeof orders.$inferSelect;

const statuses = [
  "ALL",
  "PENDING",
  "PROCESSING",
  "AWAITING_PAYMENT",
  "COMPLETED",
  "FAILED",
  "EXPIRED",
  "CANCELLED",
];

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const query = search.trim().toLowerCase();

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(query) ||
      order.customerEmail.toLowerCase().includes(query);

    const matchesStatus = status === "ALL" || order.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="absolute left-3 top-3 size-4 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search orders"
            placeholder="Search by customer or order ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 pl-9"
          />
        </div>

        <select
          aria-label="Filter by order status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-10 max-w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item === "ALL" ? "All statuses" : item.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {filteredOrders.length} of {orders.length} orders
      </p>

      {filteredOrders.length === 0 ? (
        <EmptyState
          title="No matching orders"
          description="Try changing your search or create a new order."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs" title={order.id}>
                    {order.id.slice(0, 8)}
                  </TableCell>

                  <TableCell>{order.customerEmail}</TableCell>

                  <TableCell className="tabular-nums">
                    {formatCurrency(order.totalCents)}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
