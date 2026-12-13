import { desc } from "drizzle-orm";

import { db } from "@/db";
import { notifications } from "@/db/schema";

type NotificationInput = {
  orderId: string;
  type: "PAYMENT_REMINDER" | "ORDER_COMPLETED";
  message: string;
};

export const notificationService = {
  async create(input: NotificationInput) {
    const dedupeKey = `${input.type}-${input.orderId}`;

    await db
      .insert(notifications)
      .values({
        ...input,
        dedupeKey,
      })
      .onConflictDoNothing({
        target: notifications.dedupeKey,
      });

    return {
      orderId: input.orderId,
      type: input.type,
      status: "recorded",
    };
  },

  async findRecent() {
    return db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(10);
  },
};
