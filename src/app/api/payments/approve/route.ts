import { AppError } from "@/lib/errors";

import { approvePaymentSchema } from "@/features/payments/payment.schema";
import { paymentService } from "@/features/payments/payment.service";

import { inngest } from "@/inngest/client";
import { paymentApproved } from "@/inngest/events";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = approvePaymentSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json({ message: "Invalid order ID" }, { status: 400 });
    }

    const { orderId } = parsed.data;

    const payment = await paymentService.approve(orderId);

    try {
      await inngest.send(paymentApproved.create({ orderId }));
    } catch (error) {
      console.error("Payment approval event failed", {
        orderId,
        error,
      });

      return Response.json({
        message: "Payment approved, event delivery unconfirmed",
        data: payment,
        eventPublished: false,
      });
    }

    return Response.json({
      message: "Payment approved successfully",
      data: payment,
      eventPublished: true,
    });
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

    console.error("Payment approval failed:", error);

    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
