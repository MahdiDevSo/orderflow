import { paymentRepository } from "@/features/payments/payment.repository";
import { ApprovePaymentButton } from "@/features/payments/components/approve-payment-button";

import { PageHeader } from "@/components/shared/page-header";
import { RefreshButton } from "@/components/shared/refresh-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { formatCurrency } from "@/lib/format";

export default async function PaymentsPage() {
  const payments = await paymentRepository.findAll();

  const approvedAmount = payments
    .filter((payment) => payment.status === "APPROVED")
    .reduce((total, payment) => total + payment.amountCents, 0);

  const pending = payments.filter(
    (payment) => payment.status === "PENDING",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Review and approve simulated order payments."
        action={<RefreshButton />}
      />

      <div
        role="note"
        className="rounded-lg border bg-warning-soft p-4 text-sm text-warning"
      >
        Development mode. Payment approvals are simulated and do not transfer
        real money.
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 p-6">
            <p className="text-sm text-muted-foreground">
              Approved Payment Value
            </p>

            <p className="metric-value">{formatCurrency(approvedAmount)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-6">
            <p className="text-sm text-muted-foreground">Pending Payments</p>

            <p className="metric-value">{pending}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Records</CardTitle>
        </CardHeader>

        <CardContent>
          {payments.length === 0 ? (
            <EmptyState
              title="No payments yet"
              description="Payments appear after an order reserves inventory."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Order status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-xs">
                        {payment.orderId.slice(0, 8)}
                      </TableCell>

                      <TableCell>{payment.customerEmail}</TableCell>

                      <TableCell className="tabular-nums">
                        {formatCurrency(payment.amountCents)}
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={payment.status} />
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={payment.orderStatus} />
                      </TableCell>

                      <TableCell>
                        {payment.status === "PENDING" &&
                        payment.orderStatus === "AWAITING_PAYMENT" ? (
                          <ApprovePaymentButton orderId={payment.orderId} />
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No action required
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
