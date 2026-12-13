import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { orders, orderItems, payments, products } from "@/db/schema";

export const orderRecoveryService = {
  async recover(orderId: string) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update");

      if (!order) {
        return { orderId, status: "NOT_FOUND" };
      }

      if (
        order.status === "COMPLETED" ||
        order.status === "EXPIRED" ||
        order.status === "FAILED" ||
        order.status === "CANCELLED"
      ) {
        return {
          orderId,
          status: order.status,
        };
      }

      const [payment] = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId));

      // Never restore stock for an approved payment.
      if (payment?.status === "APPROVED") {
        await tx
          .update(orders)
          .set({
            status: "COMPLETED",
            updatedAt: new Date(),
          })
          .where(eq(orders.id, orderId));

        return {
          orderId,
          status: "COMPLETED",
        };
      }

      // Restore stock only if inventory was reserved.
      if (
        order.status === "PROCESSING" ||
        order.status === "AWAITING_PAYMENT"
      ) {
        const items = await tx
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, orderId))
          .orderBy(orderItems.productId);

        for (const item of items) {
          await tx
            .update(products)
            .set({
              stock: sql`${products.stock} + ${item.quantity}`,
            })
            .where(eq(products.id, item.productId));
        }
      }

      if (payment?.status === "PENDING") {
        await tx
          .update(payments)
          .set({ status: "EXPIRED" })
          .where(eq(payments.id, payment.id));
      }

      await tx
        .update(orders)
        .set({
          status: "FAILED",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      return {
        orderId,
        status: "FAILED",
      };
    });
  },
};
