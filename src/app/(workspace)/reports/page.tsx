import { reportService } from "@/features/reports/report.service";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";

import { PageHeader } from "@/components/shared/page-header";
import { RefreshButton } from "@/components/shared/refresh-button";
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

export default async function ReportsPage() {
  const reports = await reportService.findRecent();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Review automatically generated daily order reports."
        action={<RefreshButton />}
      />

      <RevenueChart reports={reports.slice(0, 7)} />

      <Card>
        <CardHeader>
          <CardTitle>Daily Reports</CardTitle>
        </CardHeader>

        <CardContent>
          {reports.length === 0 ? (
            <EmptyState
              title="No reports generated"
              description="The scheduled Inngest workflow will populate this page."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Total Orders</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Revenue</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">
                        {report.reportDate}
                      </TableCell>

                      <TableCell>{report.totalOrders}</TableCell>

                      <TableCell>{report.completedOrders}</TableCell>

                      <TableCell className="font-medium tabular-nums">
                        {formatCurrency(report.revenueCents)}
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
