import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, payments } from "@/db/schema";

export const paymentRepository = {
  async findAll() {
    return db
      .select({
        id: payments.id,
        orderId: payments.orderId,
        amountCents: payments.amountCents,
        status: payments.status,
        orderStatus: orders.status,
        customerEmail: orders.customerEmail,
        createdAt: payments.createdAt,
      })
      .from(payments)
      .innerJoin(orders, eq(payments.orderId, orders.id))
      .orderBy(desc(payments.createdAt));
  },
};
