import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, orderItems } from "@/db/schema";

type NewOrderItem = {
  productId: string;
  quantity: number;
  unitPriceCents: number;
};

type NewOrder = {
  customerEmail: string;
  totalCents: number;
  items: NewOrderItem[];
};

export const orderRepository = {
  async create(input: NewOrder) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .insert(orders)
        .values({
          customerEmail: input.customerEmail,
          totalCents: input.totalCents,
          status: "PENDING",
        })
        .returning();

      if (!order) {
        throw new Error("Failed to create order");
      }

      const items = await tx
        .insert(orderItems)
        .values(
          input.items.map((item) => ({
            orderId: order.id,
            ...item,
          })),
        )
        .returning();

      return { ...order, items };
    });
  },

  async findAll() {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  },

  async findById(id: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));

    return order ?? null;
  },
};
