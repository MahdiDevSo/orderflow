import { asc, inArray } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";

export const productRepository = {
  async findAll() {
    return db.select().from(products).orderBy(asc(products.name));
  },

  async findByIds(ids: string[]) {
    if (ids.length === 0) {
      return [];
    }

    return db.select().from(products).where(inArray(products.id, ids));
  },
};
