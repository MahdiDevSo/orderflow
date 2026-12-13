import { z } from "zod";

export const approvePaymentSchema = z.object({
  orderId: z.string().uuid(),
});

export type ApprovePaymentInput = z.infer<typeof approvePaymentSchema>;
