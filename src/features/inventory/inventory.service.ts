import { and, eq, gte, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  orders,
  orderItems,
  products,
} from "@/db/schema";

import { AppError } from "@/lib/errors";

export const inventoryService = {
  async reserveForOrder(orderId: string) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update");

      if (!order) {
        throw new AppError("Order not found", 404);
      }

      if (order.status === "PROCESSING") {
        return { orderId, reserved: true };
      }

      if (order.status !== "PENDING") {
        throw new AppError(
          "Invalid order status for reservation",
          409,
        );
      }

      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId))
        .orderBy(orderItems.productId);

      if (items.length === 0) {
        throw new AppError("Order has no items", 409);
      }

      for (const item of items) {
        const [updated] = await tx
          .update(products)
          .set({
            stock: sql`${products.stock} - ${item.quantity}`,
          })
          .where(
            and(
              eq(products.id, item.productId),
              gte(products.stock, item.quantity),
            ),
          )
          .returning({ id: products.id });

        if (!updated) {
          throw new AppError("Insufficient stock", 409);
        }
      }

      await tx
        .update(orders)
        .set({
          status: "PROCESSING",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      return { orderId, reserved: true };
    });
  },
};