import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { orders, orderItems, payments, products } from "@/db/schema";

import { AppError } from "@/lib/errors";

export const paymentService = {
  async prepare(orderId: string) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update");

      if (!order) {
        throw new AppError("Order not found", 404);
      }

      const [existingPayment] = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId));

      if (existingPayment) {
        return existingPayment;
      }

      if (order.status !== "PROCESSING") {
        throw new AppError("Invalid order status", 409);
      }

      const [payment] = await tx
        .insert(payments)
        .values({
          orderId,
          amountCents: order.totalCents,
          status: "PENDING",
        })
        .returning();

      if (!payment) {
        throw new Error("Failed to create payment");
      }

      await tx
        .update(orders)
        .set({
          status: "AWAITING_PAYMENT",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      return payment;
    });
  },

  async approve(orderId: string) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update");

      if (!order) {
        throw new AppError("Order not found", 404);
      }

      const [payment] = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId));

      if (!payment) {
        throw new AppError("Payment not found", 404);
      }

      if (payment.status === "APPROVED") {
        return payment;
      }

      if (order.status !== "AWAITING_PAYMENT" || payment.status !== "PENDING") {
        throw new AppError("Payment cannot be approved", 409);
      }

      const [approvedPayment] = await tx
        .update(payments)
        .set({ status: "APPROVED" })
        .where(eq(payments.id, payment.id))
        .returning();

      return approvedPayment;
    });
  },

  async resolveOrder(orderId: string) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update");

      if (!order) {
        throw new AppError("Order not found", 404);
      }

      if (order.status === "COMPLETED" || order.status === "EXPIRED") {
        return {
          orderId,
          status: order.status,
        };
      }

      if (order.status !== "AWAITING_PAYMENT") {
        throw new AppError("Invalid order status", 409);
      }

      const [payment] = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId));

      if (!payment) {
        throw new AppError("Payment not found", 404);
      }

      if (payment.status === "APPROVED") {
        await tx
          .update(orders)
          .set({
            status: "COMPLETED",
            updatedAt: new Date(),
          })
          .where(eq(orders.id, orderId));

        return {
          orderId,
          status: "COMPLETED" as const,
        };
      }

      if (payment.status !== "PENDING") {
        throw new AppError("Invalid payment status", 409);
      }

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

      await tx
        .update(payments)
        .set({ status: "EXPIRED" })
        .where(eq(payments.id, payment.id));

      await tx
        .update(orders)
        .set({
          status: "EXPIRED",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      return {
        orderId,
        status: "EXPIRED" as const,
      };
    });
  },
};
