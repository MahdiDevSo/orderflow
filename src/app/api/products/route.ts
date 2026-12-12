import { productRepository } from "@/features/products/product.repository";

export async function GET() {
  try {
    const products = await productRepository.findAll();

    return Response.json({ data: products });
  } catch (error) {
    console.error("Failed to fetch products:", error);

    return Response.json(
      { message: "Failed to fetch products" },
      { status: 500 },
    );
  }
}
