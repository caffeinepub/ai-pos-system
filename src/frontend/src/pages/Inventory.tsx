import type { Product } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetInventoryReport, useUpdateProduct } from "@/hooks/useProducts";
import { formatINR, getStockStatus, paiseToRupees } from "@/lib/gst";
import { SAMPLE_STORE_ID } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Boxes,
  Package,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function Inventory() {
  const { data: products = [], isLoading } = useGetInventoryReport();
  const updateProduct = useUpdateProduct();

  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState("");
  const [adjustType, setAdjustType] = useState<"add" | "reduce">("add");
  const [adjustReason, setAdjustReason] = useState("");

  const stats = useMemo(() => {
    const lowStock = products.filter(
      (p) => getStockStatus(p.stockQty, p.lowStockThreshold) === "low",
    );
    const critical = products.filter(
      (p) => getStockStatus(p.stockQty, p.lowStockThreshold) === "critical",
    );
    const totalValue = products.reduce(
      (sum, p) => sum + paiseToRupees(p.costPrice) * Number(p.stockQty),
      0,
    );
    return { lowStock, critical, totalValue };
  }, [products]);

  const handleAdjustSubmit = async () => {
    if (!adjustProduct || !adjustQty) return;
    const qty = Number.parseInt(adjustQty);
    if (Number.isNaN(qty) || qty <= 0) {
      toast.error("Enter a valid quantity");
      return;
    }

    const newQty =
      adjustType === "add"
        ? Number(adjustProduct.stockQty) + qty
        : Math.max(0, Number(adjustProduct.stockQty) - qty);

    try {
      await updateProduct.mutateAsync({
        id: adjustProduct.barcode,
        input: {
          name: adjustProduct.name,
          hsnCode: adjustProduct.hsnCode,
          category: adjustProduct.category,
          price: adjustProduct.price,
          costPrice: adjustProduct.costPrice,
          gstPercent: adjustProduct.gstPercent,
          stockQty: BigInt(newQty),
          lowStockThreshold: adjustProduct.lowStockThreshold,
          storeId: SAMPLE_STORE_ID,
        },
      });
      toast.success(
        `Stock ${adjustType === "add" ? "added" : "reduced"}: ${adjustProduct.name} → ${newQty}`,
      );
      setAdjustProduct(null);
      setAdjustQty("");
    } catch {
      toast.error("Failed to adjust stock");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="p-4 space-y-4"
      data-ocid="inventory.page"
    >
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="border border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Products</p>
            <p className="text-2xl font-bold">{products.length}</p>
          </CardContent>
        </Card>
        <Card className="border border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Low Stock</p>
            <p className="text-2xl font-bold text-warning">
              {stats.lowStock.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Out of Stock</p>
            <p className="text-2xl font-bold text-destructive">
              {stats.critical.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">
              Inventory Value
            </p>
            <p className="text-xl font-bold">₹{stats.totalValue.toFixed(0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Low stock alerts */}
      {stats.critical.length > 0 && (
        <div
          className="p-3 rounded-xl border border-destructive/30 bg-destructive/5 space-y-2"
          data-ocid="inventory.critical.card"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <p className="text-sm font-semibold text-destructive">
              {stats.critical.length} out of stock!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.critical.map((p) => (
              <Badge
                key={String(p.barcode)}
                variant="destructive"
                className="text-xs"
              >
                {p.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Inventory table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
        <div className="p-3 border-b border-border">
          <h2 className="font-semibold flex items-center gap-2">
            <Boxes className="h-4 w-4 text-primary" />
            Stock Levels
          </h2>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div
            className="flex flex-col items-center py-12 gap-3"
            data-ocid="inventory.empty_state"
          >
            <Package className="h-12 w-12 text-muted-foreground/30" />
            <p className="text-muted-foreground">No products in inventory</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs">Product</TableHead>
                  <TableHead className="text-xs text-right">Stock</TableHead>
                  <TableHead className="text-xs text-right">
                    Threshold
                  </TableHead>
                  <TableHead className="text-xs text-right">Value</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Adjust</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="inventory.table">
                {products.map((product, idx) => {
                  const status = getStockStatus(
                    product.stockQty,
                    product.lowStockThreshold,
                  );
                  const value =
                    paiseToRupees(product.costPrice) * Number(product.stockQty);

                  return (
                    <TableRow
                      key={String(product.barcode)}
                      className={cn(
                        status === "critical" && "bg-destructive/5",
                        status === "low" && "bg-warning/5",
                      )}
                      data-ocid={`inventory.item.${idx + 1}`}
                    >
                      <TableCell className="text-sm font-medium max-w-[180px]">
                        <span className="block truncate">{product.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {product.category}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={cn(
                            "font-bold",
                            status === "ok" && "text-success",
                            status === "low" && "text-warning",
                            status === "critical" && "text-destructive",
                          )}
                        >
                          {String(product.stockQty)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {String(product.lowStockThreshold)}
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        ₹{value.toFixed(0)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-[10px] capitalize",
                            status === "ok" && "bg-success/10 text-success",
                            status === "low" && "bg-warning/10 text-warning",
                            status === "critical" &&
                              "bg-destructive/10 text-destructive",
                          )}
                        >
                          {status === "critical" ? "Out of Stock" : status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => {
                            setAdjustProduct(product);
                            setAdjustQty("");
                            setAdjustType("add");
                            setAdjustReason("");
                          }}
                          data-ocid={`inventory.adjust_button.${idx + 1}`}
                        >
                          Adjust
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Stock Adjustment Dialog */}
      <Dialog
        open={!!adjustProduct}
        onOpenChange={(open) => !open && setAdjustProduct(null)}
      >
        <DialogContent data-ocid="inventory.adjust.dialog">
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
          </DialogHeader>
          {adjustProduct && (
            <div className="space-y-3">
              <p className="text-sm font-medium">{adjustProduct.name}</p>
              <p className="text-xs text-muted-foreground">
                Current stock: <strong>{String(adjustProduct.stockQty)}</strong>{" "}
                units
              </p>
              <div className="space-y-1">
                <Label>Adjustment Type</Label>
                <Select
                  value={adjustType}
                  onValueChange={(v) => setAdjustType(v as "add" | "reduce")}
                >
                  <SelectTrigger data-ocid="inventory.adjust_type.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">
                      <span className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-success" /> Add
                        Stock
                      </span>
                    </SelectItem>
                    <SelectItem value="reduce">
                      <span className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-destructive" />{" "}
                        Reduce Stock
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  min={1}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="Enter quantity"
                  data-ocid="inventory.adjust_qty.input"
                />
              </div>
              <div className="space-y-1">
                <Label>Reason (optional)</Label>
                <Input
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Received new stock, Damaged goods"
                  data-ocid="inventory.adjust_reason.input"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAdjustProduct(null)}
              data-ocid="inventory.adjust_cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdjustSubmit}
              disabled={updateProduct.isPending}
              data-ocid="inventory.adjust_save.primary_button"
            >
              {adjustType === "add" ? (
                <TrendingUp className="h-4 w-4 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 mr-1" />
              )}
              {adjustType === "add" ? "Add Stock" : "Reduce Stock"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
