import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  integer,
  timestamp,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const orderStatus = pgEnum("order_status", [
  "PENDING",
  "PROCESSING",
  "AWAITING_PAYMENT",
  "COMPLETED",
  "FAILED",
  "EXPIRED",
  "CANCELLED",
]);

export const paymentStatus = pgEnum("payment_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "EXPIRED",
]);

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 150 }).notNull(),
    sku: varchar("sku", { length: 50 }).notNull().unique(),
    priceCents: integer("price_cents").notNull(),
    stock: integer("stock").notNull().default(0),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check("product_stock_check", sql`${table.stock} >= 0`),
    check("product_price_check", sql`${table.priceCents} > 0`),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    customerEmail: varchar("customer_email", {
      length: 255,
    }).notNull(),
    status: orderStatus("status").default("PENDING").notNull(),
    totalCents: integer("total_cents").notNull(),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [check("order_total_check", sql`${table.totalCents} > 0`)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .references(() => orders.id)
      .notNull(),
    productId: uuid("product_id")
      .references(() => products.id)
      .notNull(),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (table) => [
    check("item_quantity_check", sql`${table.quantity} > 0`),
    check("item_price_check", sql`${table.unitPriceCents} > 0`),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .references(() => orders.id)
      .notNull()
      .unique(),
    amountCents: integer("amount_cents").notNull(),
    status: paymentStatus("status").default("PENDING").notNull(),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [check("payment_amount_check", sql`${table.amountCents} > 0`)],
);
