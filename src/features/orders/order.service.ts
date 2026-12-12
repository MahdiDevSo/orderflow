import { AppError } from "@/lib/errors";

import { productRepository } from "@/features/products/product.repository";
import { orderRepository } from "./order.repository";
import type { CreateOrderInput } from "./order.schema";

export const orderService = {
  async create(input: CreateOrderInput) {
    const productIds = input.items.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      throw new AppError("Duplicate products are not allowed");
    }

    const products = await productRepository.findByIds(productIds);

    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );

    const items = input.items.map((item) => {
      const product = productMap.get(item.productId);

      if (!product) {
        throw new AppError("Product not found", 404);
      }

      if (product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for ${product.name}`, 409);
      }

      return {
        productId: product.id,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
      };
    });

    const totalCents = items.reduce(
      (total, item) => total + item.unitPriceCents * item.quantity,
      0,
    );

    if (
      !Number.isSafeInteger(totalCents) ||
      totalCents <= 0 ||
      totalCents > 2_147_483_647
    ) {
      throw new AppError("Invalid order total");
    }

    return orderRepository.create({
      customerEmail: input.customerEmail,
      totalCents,
      items,
    });
  },

  async findAll() {
    return orderRepository.findAll();
  },
};
