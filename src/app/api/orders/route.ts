import { AppError } from "@/lib/errors";

import { createOrderSchema } from "@/features/orders/order.schema";
import { orderService } from "@/features/orders/order.service";

import { inngest } from "@/inngest/client";
import { orderCreated } from "@/inngest/events";

export async function GET() {
  try {
    const orders = await orderService.findAll();

    return Response.json({ data: orders });
  } catch (error) {
    console.error("Failed to fetch orders:", error);

    return Response.json(
      { message: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          message: "Invalid order data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const order = await orderService.create(parsed.data);

    try {
      await inngest.send({
        ...orderCreated.create({
          orderId: order.id,
        }),
        id: `order-created-${order.id}`,
      });
    } catch (error) {
      console.error("Order event publishing failed", {
        orderId: order.id,
        error,
      });

      return Response.json(
        {
          message: "Order created, but processing was not confirmed",
          data: order,
          eventPublished: false,
        },
        { status: 201 },
      );
    }

    return Response.json(
      {
        message: "Order created successfully",
        data: order,
        eventPublished: true,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ message: "Invalid JSON" }, { status: 400 });
    }

    if (error instanceof AppError) {
      return Response.json(
        { message: error.message },
        { status: error.statusCode },
      );
    }

    console.error("Order creation failed:", error);

    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
