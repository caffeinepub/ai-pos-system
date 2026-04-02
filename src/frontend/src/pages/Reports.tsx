import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useGetAllProducts } from "@/hooks/useProducts";
import { formatINR } from "@/lib/gst";
import {
  SAMPLE_MONTHLY_SALES,
  SAMPLE_RECENT_BILLS,
  SAMPLE_WEEKLY_SALES,
} from "@/lib/sample-data";
import {
  Download,
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PIE_COLORS = [
  "oklch(0.52 0.23 264)",
  "oklch(0.65 0.19 145)",
  "oklch(0.72 0.19 60)",
  "oklch(0.63 0.22 30)",
  "oklch(0.6 0.2 300)",
];

type TimeRange = "weekly" | "monthly";

const REVENUE_PROFIT_DATA = SAMPLE_MONTHLY_SALES.map((m) => ({
  ...m,
  profit: Math.round(m.sales * 0.22),
}));

const CATEGORY_DATA = [
  { name: "Grocery", value: 42 },
  { name: "Dairy", value: 18 },
  { name: "Snacks", value: 15 },
  { name: "Personal Care", value: 14 },
  { name: "Pharmacy", value: 11 },
];

export function Reports() {
  const { data: products = [] } = useGetAllProducts();

  const [timeRange, setTimeRange] = useState<TimeRange>("weekly");

  const chartData =
    timeRange === "weekly" ? SAMPLE_WEEKLY_SALES : SAMPLE_MONTHLY_SALES;
  const xKey = timeRange === "weekly" ? "day" : "month";

  const handleExportCSV = () => {
    const rows = [
      ["Date", "Customer", "Amount", "Items", "Status"],
      ...SAMPLE_RECENT_BILLS.map((b) => [
        b.date,
        b.customer,
        b.amount,
        b.items,
        b.status,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sales-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalRevenue = chartData.reduce((s, d) => s + d.sales, 0);
  const totalOrders = chartData.reduce((s, d) => s + d.orders, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="p-4 space-y-4"
      data-ocid="reports.page"
    >
      <Tabs defaultValue="sales">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <TabsList>
            <TabsTrigger value="sales" data-ocid="reports.sales.tab">
              Sales
            </TabsTrigger>
            <TabsTrigger value="products" data-ocid="reports.products.tab">
              Products
            </TabsTrigger>
            <TabsTrigger value="inventory" data-ocid="reports.inventory.tab">
              Inventory
            </TabsTrigger>
          </TabsList>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            data-ocid="reports.export.button"
          >
            <Download className="h-4 w-4 mr-1" /> Export CSV
          </Button>
        </div>

        {/* Sales Tab */}
        <TabsContent value="sales" className="space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border border-border shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <IndianRupee className="h-4 w-4 text-primary" />
                  <p className="text-xs text-muted-foreground">Total Revenue</p>
                </div>
                <p className="text-2xl font-bold">
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <ShoppingCart className="h-4 w-4 text-primary" />
                  <p className="text-xs text-muted-foreground">Total Orders</p>
                </div>
                <p className="text-2xl font-bold">{totalOrders}</p>
              </CardContent>
            </Card>
          </div>

          {/* Time range toggle */}
          <div className="flex gap-2">
            <Button
              variant={timeRange === "weekly" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("weekly")}
              data-ocid="reports.weekly.tab"
            >
              Weekly
            </Button>
            <Button
              variant={timeRange === "monthly" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("monthly")}
              data-ocid="reports.monthly.tab"
            >
              Monthly
            </Button>
          </div>

          {/* Area chart */}
          <Card className="border border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Sales Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="rGrad" x1="0" y1="0" x2="0" y2="1">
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
                    dataKey={xKey}
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={45}
                  />
                  <Tooltip
                    formatter={(v: number) => [
                      `₹${v.toLocaleString("en-IN")}`,
                      "Sales",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="oklch(0.52 0.23 264)"
                    fill="url(#rGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Revenue vs Profit */}
          <Card className="border border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                Revenue vs Profit (Monthly)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={REVENUE_PROFIT_DATA}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.91 0.008 260)"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={45}
                  />
                  <Tooltip
                    formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="oklch(0.52 0.23 264)"
                    strokeWidth={2}
                    name="Revenue"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="oklch(0.65 0.19 145)"
                    strokeWidth={2}
                    name="Profit"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Sales history table */}
          <Card className="border border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Recent Sales</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs">Invoice</TableHead>
                      <TableHead className="text-xs">Date</TableHead>
                      <TableHead className="text-xs">Customer</TableHead>
                      <TableHead className="text-xs text-right">
                        Amount
                      </TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SAMPLE_RECENT_BILLS.map((bill, idx) => (
                      <TableRow
                        key={bill.id}
                        data-ocid={`reports.bill.item.${idx + 1}`}
                      >
                        <TableCell className="text-xs font-mono">
                          INV-{String(bill.id).padStart(4, "0")}
                        </TableCell>
                        <TableCell className="text-xs">{bill.date}</TableCell>
                        <TableCell className="text-xs">
                          {bill.customer}
                        </TableCell>
                        <TableCell className="text-xs text-right font-semibold">
                          ₹{bill.amount}
                        </TableCell>
                        <TableCell>
                          <Badge className="text-[10px] bg-success/10 text-success border-0">
                            {bill.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          {/* Category pie */}
          <Card className="border border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Sales by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={CATEGORY_DATA}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {CATEGORY_DATA.map((entry, i) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[i % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${v}%`, "Share"]} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top products bar */}
          <Card className="border border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={products.slice(0, 8).map((p) => ({
                    name: p.name.slice(0, 12),
                    sold: Math.floor(Math.random() * 50) + 10,
                  }))}
                  layout="vertical"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.91 0.008 260)"
                  />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{ fontSize: 10 }}
                    width={80}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="sold"
                    fill="oklch(0.52 0.23 264)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <Card className="border border-border shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                Inventory Report
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs">Product</TableHead>
                      <TableHead className="text-xs text-right">
                        Stock
                      </TableHead>
                      <TableHead className="text-xs text-right">
                        Value
                      </TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((p, idx) => {
                      const val =
                        (Number(p.costPrice) / 100) * Number(p.stockQty);
                      const status =
                        Number(p.stockQty) === 0
                          ? "critical"
                          : Number(p.stockQty) <= Number(p.lowStockThreshold)
                            ? "low"
                            : "ok";
                      return (
                        <TableRow
                          key={String(p.barcode)}
                          data-ocid={`reports.inventory.item.${idx + 1}`}
                        >
                          <TableCell className="text-xs font-medium">
                            {p.name}
                          </TableCell>
                          <TableCell className="text-xs text-right">
                            {String(p.stockQty)}
                          </TableCell>
                          <TableCell className="text-xs text-right">
                            ₹{val.toFixed(0)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={`text-[10px] ${
                                status === "ok"
                                  ? "bg-success/10 text-success"
                                  : status === "low"
                                    ? "bg-warning/10 text-warning"
                                    : "bg-destructive/10 text-destructive"
                              }`}
                            >
                              {status === "critical" ? "Out of Stock" : status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
