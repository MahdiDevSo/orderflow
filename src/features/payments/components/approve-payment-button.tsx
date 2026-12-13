"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

export function ApprovePaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [approved, setApproved] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function approvePayment() {
    if (pending || approved) return;

    const confirmed = window.confirm("Approve this simulated payment?");

    if (!confirmed) return;

    setPending(true);
    setMessage("");
    setFailed(false);

    try {
      const response = await fetch("/api/payments/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Payment approval failed.");
      }

      setApproved(true);

      setMessage(
        result.eventPublished === false
          ? "Payment approved. Event delivery unconfirmed."
          : "Payment approved. Refresh to track order completion.",
      );

      router.refresh();
    } catch (error) {
      setFailed(true);

      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        size="sm"
        disabled={pending || approved}
        onClick={approvePayment}
      >
        {pending ? "Approving..." : approved ? "Approved" : "Approve"}
      </Button>

      {message && (
        <p
          role={failed ? "alert" : "status"}
          className={`max-w-48 text-xs ${
            failed ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
