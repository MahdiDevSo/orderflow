import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { products } from "./schema";

async function seed() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool);

  try {
    await db
      .insert(products)
      .values([
        {
          sku: "KB-001",
          name: "Mechanical Keyboard",
          priceCents: 4999,
          stock: 20,
        },
        {
          sku: "MS-001",
          name: "Wireless Mouse",
          priceCents: 2499,
          stock: 30,
        },
        {
          sku: "HP-001",
          name: "USB Headphones",
          priceCents: 3999,
          stock: 15,
        },
      ])
      .onConflictDoNothing({
        target: products.sku,
      });

    console.log("Products seeded successfully");
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
});
