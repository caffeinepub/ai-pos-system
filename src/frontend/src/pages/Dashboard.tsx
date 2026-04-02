import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetDailySales, useSampleRecentBills } from "@/hooks/useBills";
import { useGetAllProducts } from "@/hooks/useProducts";
import { formatCompactINR, formatINR, getStockStatus } from "@/lib/gst";
import { SAMPLE_WEEKLY_SALES } from "@/lib/sample-data";
import type { Page } from "@/types/pos";
import {
  BarChart3,
  IndianRupee,
  Package,
  Plus,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { data: products = [], isLoading: loadingProducts } =
    useGetAllProducts();
  const { data: dailySales, isLoading: loadingSales } = useGetDailySales();
  const recentBills = useSampleRecentBills();

  const lowStockCount = useMemo(
    () =>
      products.filter(
        (p) => getStockStatus(p.stockQty, p.lowStockThreshold) !== "ok",
      ).length,
    [products],
  );

  const topCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
  }, [products]);

  const isLoading = loadingProducts || loadingSales;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4 p-4"
      data-ocid="dashboard.page"
    >
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Today's Sales"
          value={
            dailySales !== undefined
              ? formatCompactINR(dailySales)
              : isLoading
                ? ""
                : "₹12,450"
          }
          badge="+8%"
          badgeVariant="success"
          isLoading={isLoading}
          ocid="dashboard.sales.card"
          trend="vs yesterday"
        />
        <StatCard
          title="Orders Today"
          value={isLoading ? "" : "18"}
          badge="+3"
          badgeVariant="info"
          isLoading={isLoading}
          ocid="dashboard.orders.card"
          trend="since morning"
        />
        <StatCard
          title="Low Stock Alerts"
          value={isLoading ? "" : lowStockCount}
          badge={lowStockCount > 0 ? "Action needed" : "All good"}
          badgeVariant={lowStockCount > 0 ? "warning" : "success"}
          isLoading={loadingProducts}
          ocid="dashboard.lowstock.card"
          trend={`${products.length} total products`}
        />
        <StatCard
          title="Top Category"
          value={isLoading ? "" : topCategory}
          badge="Most stocked"
          badgeVariant="info"
          isLoading={loadingProducts}
          ocid="dashboard.category.card"
          trend="by product count"
        />
      </div>

      {/* Quick actions */}
      <div className="flex gap-2 flex-wrap">
        <Button
          onClick={() => onNavigate("pos")}
          className="flex items-center gap-2"
          data-ocid="dashboard.new_sale.primary_button"
        >
          <ShoppingCart className="h-4 w-4" />
          New Sale
        </Button>
        <Button
          variant="outline"
          onClick={() => onNavigate("products")}
          className="flex items-center gap-2"
          data-ocid="dashboard.add_product.secondary_button"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
        <Button
          variant="outline"
          onClick={() => onNavigate("reports")}
          className="flex items-center gap-2"
          data-ocid="dashboard.view_reports.secondary_button"
        >
          <BarChart3 className="h-4 w-4" />
          View Reports
        </Button>
      </div>

      {/* Sales chart */}
      <Card className="border border-border shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Last 7 Days Sales
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={SAMPLE_WEEKLY_SALES}>
                <defs>
                  <linearGradient
                    id="salesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="oklch(0.52 0.23 264)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.52 0.23 264)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.91 0.008 260)"
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  formatter={(val: number) => [
                    formatINR(BigInt(Math.round(val * 100))),
                    "Sales",
                  ]}
                  contentStyle={{ fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="oklch(0.52 0.23 264)"
                  fill="url(#salesGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Recent transactions */}
      <Card className="border border-border shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-primary" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs">Invoice</TableHead>
                    <TableHead className="text-xs">Customer</TableHead>
                    <TableHead className="text-xs text-right">Amount</TableHead>
                    <TableHead className="text-xs text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentBills.map((bill, idx) => (
                    <TableRow
                      key={bill.id}
                      data-ocid={`dashboard.transactions.item.${idx + 1}`}
                    >
                      <TableCell className="text-xs font-mono">
                        INV-{String(bill.id).padStart(4, "0")}
                      </TableCell>
                      <TableCell className="text-xs">{bill.customer}</TableCell>
                      <TableCell className="text-xs text-right font-semibold">
                        ₹{bill.amount.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge className="text-[10px] bg-success/10 text-success border-0">
                          {bill.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Low stock warning */}
      {lowStockCount > 0 && !loadingProducts && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-3 rounded-xl border border-warning/30 bg-warning/5 flex items-center justify-between gap-3"
          data-ocid="dashboard.lowstock.card"
        >
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-warning flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold">
                {lowStockCount} product{lowStockCount > 1 ? "s" : ""} running
                low
              </p>
              <p className="text-xs text-muted-foreground">
                Restock soon to avoid stockouts
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("inventory")}
            className="flex-shrink-0"
            data-ocid="dashboard.view_inventory.secondary_button"
          >
            View
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
