import type { Product, ProductInput } from "@/backend";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  useAddProduct,
  useGetAllProducts,
  useUpdateProduct,
} from "@/hooks/useProducts";
import { formatINR, generateBarcode, getStockStatus } from "@/lib/gst";
import { CATEGORIES, SAMPLE_STORE_ID } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import {
  Barcode,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const DISPLAY_CATEGORIES = CATEGORIES.filter((c) => c !== "All");

interface ProductFormState {
  name: string;
  hsnCode: string;
  category: string;
  price: string;
  costPrice: string;
  gstPercent: string;
  stockQty: string;
  lowStockThreshold: string;
  barcode: string;
}

const DEFAULT_FORM_STATE: ProductFormState = {
  name: "",
  hsnCode: "",
  category: "Grocery",
  price: "",
  costPrice: "",
  gstPercent: "18",
  stockQty: "0",
  lowStockThreshold: "10",
  barcode: "",
};

export function Products() {
  const { data: products = [], isLoading } = useGetAllProducts();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(DEFAULT_FORM_STATE);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(p.barcode).includes(searchQuery) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat =
        categoryFilter === "All" || p.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [products, searchQuery, categoryFilter]);

  const handleEdit = (product: Product) => {
    setEditProduct(product);
    setForm({
      name: product.name,
      hsnCode: product.hsnCode,
      category: product.category,
      price: String(Number(product.price) / 100),
      costPrice: String(Number(product.costPrice) / 100),
      gstPercent: String(product.gstPercent),
      stockQty: String(product.stockQty),
      lowStockThreshold: String(product.lowStockThreshold),
      barcode: String(product.barcode),
    });
    setAddDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setEditProduct(null);
    setForm(DEFAULT_FORM_STATE);
    setAddDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.price) {
      toast.error("Product name and price are required");
      return;
    }

    const input: ProductInput = {
      name: form.name.trim(),
      hsnCode: form.hsnCode.trim(),
      category: form.category,
      price: BigInt(Math.round(Number.parseFloat(form.price) * 100)),
      costPrice: BigInt(
        Math.round(Number.parseFloat(form.costPrice || "0") * 100),
      ),
      gstPercent: BigInt(Number.parseInt(form.gstPercent) || 0),
      stockQty: BigInt(Number.parseInt(form.stockQty) || 0),
      lowStockThreshold: BigInt(Number.parseInt(form.lowStockThreshold) || 10),
      storeId: SAMPLE_STORE_ID,
    };

    try {
      if (editProduct) {
        await updateProduct.mutateAsync({ id: editProduct.barcode, input });
        toast.success("Product updated!");
      } else {
        await addProduct.mutateAsync(input);
        toast.success("Product added!");
      }
      setAddDialogOpen(false);
      setForm(DEFAULT_FORM_STATE);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target?.result as string;
      const rows = text.split("\n").slice(1); // skip header
      let count = 0;
      for (const row of rows) {
        const [name, category, price, costPrice, gst, stock, hsn] = row
          .split(",")
          .map((v) => v.trim());
        if (!name || !price) continue;
        try {
          await addProduct.mutateAsync({
            name,
            category: category || "Other",
            price: BigInt(Math.round(Number.parseFloat(price) * 100)),
            costPrice: BigInt(
              Math.round(Number.parseFloat(costPrice || "0") * 100),
            ),
            gstPercent: BigInt(Number.parseInt(gst) || 0),
            stockQty: BigInt(Number.parseInt(stock) || 0),
            hsnCode: hsn || "",
            lowStockThreshold: BigInt(10),
            storeId: SAMPLE_STORE_ID,
          });
          count++;
        } catch {}
      }
      toast.success(`Imported ${count} products`);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const isSubmitting = addProduct.isPending || updateProduct.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="p-4 space-y-4"
      data-ocid="products.page"
    >
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products, barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-ocid="products.search.input"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger
            className="w-full sm:w-40"
            data-ocid="products.category.select"
          >
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Categories</SelectItem>
            {DISPLAY_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => csvInputRef.current?.click()}
            data-ocid="products.import_csv.button"
          >
            <Upload className="h-4 w-4 mr-1" /> CSV
          </Button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCSVImport}
          />
          <Button
            onClick={handleOpenAdd}
            data-ocid="products.add.primary_button"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Product
          </Button>
        </div>
      </div>

      {/* Products table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div
            className="flex flex-col items-center py-12 gap-3"
            data-ocid="products.empty_state"
          >
            <Package className="h-12 w-12 text-muted-foreground/30" />
            <p className="text-muted-foreground">No products found</p>
            <Button onClick={handleOpenAdd}>Add your first product</Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs">Name</TableHead>
                  <TableHead className="text-xs">Barcode</TableHead>
                  <TableHead className="text-xs">Category</TableHead>
                  <TableHead className="text-xs text-right">Price</TableHead>
                  <TableHead className="text-xs text-right">GST%</TableHead>
                  <TableHead className="text-xs text-right">Stock</TableHead>
                  <TableHead className="text-xs text-right">Cost</TableHead>
                  <TableHead className="text-xs w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="products.table">
                {filteredProducts.map((product, idx) => {
                  const status = getStockStatus(
                    product.stockQty,
                    product.lowStockThreshold,
                  );
                  return (
                    <TableRow
                      key={String(product.barcode)}
                      className={cn(
                        status === "critical" && "bg-destructive/5",
                        status === "low" && "bg-warning/5",
                      )}
                      data-ocid={`products.row.${idx + 1}`}
                    >
                      <TableCell className="text-sm font-medium max-w-[200px]">
                        <span className="block truncate">{product.name}</span>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {String(product.barcode)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[11px]">
                          {product.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-right font-semibold">
                        {formatINR(product.price)}
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        {String(product.gstPercent)}%
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={cn(
                            "text-xs font-semibold",
                            status === "ok" && "text-success",
                            status === "low" && "text-warning",
                            status === "critical" && "text-destructive",
                          )}
                        >
                          {String(product.stockQty)}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-right text-muted-foreground">
                        {formatINR(product.costPrice)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleEdit(product)}
                            data-ocid={`products.edit_button.${idx + 1}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                data-ocid={`products.delete_button.${idx + 1}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Product
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "
                                  {product.name}"? This cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel data-ocid="products.delete_cancel.button">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground"
                                  onClick={() =>
                                    toast.info("Delete not available in demo")
                                  }
                                  data-ocid="products.delete_confirm.button"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent
          className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="products.form.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {editProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1">
              <Label>Product Name *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Aashirvaad Atta 5kg"
                data-ocid="products.name.input"
              />
            </div>
            <div className="space-y-1">
              <Label>Barcode</Label>
              <div className="flex gap-1">
                <Input
                  value={form.barcode}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, barcode: e.target.value }))
                  }
                  placeholder="Auto-generated"
                  className="font-mono text-sm"
                  data-ocid="products.barcode.input"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      barcode: String(generateBarcode()),
                    }))
                  }
                  title="Auto-generate"
                  data-ocid="products.generate_barcode.button"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}
              >
                <SelectTrigger data-ocid="products.form_category.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DISPLAY_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Selling Price (₹) *</Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                value={form.price}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: e.target.value }))
                }
                placeholder="0.00"
                data-ocid="products.price.input"
              />
            </div>
            <div className="space-y-1">
              <Label>Cost Price (₹)</Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                value={form.costPrice}
                onChange={(e) =>
                  setForm((p) => ({ ...p, costPrice: e.target.value }))
                }
                placeholder="0.00"
                data-ocid="products.cost_price.input"
              />
            </div>
            <div className="space-y-1">
              <Label>GST %</Label>
              <Select
                value={form.gstPercent}
                onValueChange={(v) => setForm((p) => ({ ...p, gstPercent: v }))}
              >
                <SelectTrigger data-ocid="products.gst.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["0", "5", "12", "18", "28"].map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}%
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>HSN Code</Label>
              <Input
                value={form.hsnCode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, hsnCode: e.target.value }))
                }
                placeholder="e.g. 1101"
                className="font-mono"
                data-ocid="products.hsn.input"
              />
            </div>
            <div className="space-y-1">
              <Label>Stock Quantity</Label>
              <Input
                type="number"
                min={0}
                value={form.stockQty}
                onChange={(e) =>
                  setForm((p) => ({ ...p, stockQty: e.target.value }))
                }
                data-ocid="products.stock.input"
              />
            </div>
            <div className="space-y-1">
              <Label>Low Stock Threshold</Label>
              <Input
                type="number"
                min={1}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lowStockThreshold: e.target.value }))
                }
                data-ocid="products.threshold.input"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setAddDialogOpen(false)}
              data-ocid="products.form_cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              data-ocid="products.form_save.primary_button"
            >
              {isSubmitting ? (
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
              ) : null}
              {editProduct ? "Update Product" : "Add Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
