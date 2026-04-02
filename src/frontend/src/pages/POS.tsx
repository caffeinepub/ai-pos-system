import { Variant_flat_percentage } from "@/backend";
import type { Bill, Product } from "@/backend";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { CartDrawer } from "@/components/CartDrawer";
import { GSTInvoice } from "@/components/GSTInvoice";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateBill } from "@/hooks/useBills";
import { useGetAllProducts } from "@/hooks/useProducts";
import { rupeesToPaise } from "@/lib/gst";
import { calculateGSTBreakdown } from "@/lib/gst";
import {
  CATEGORIES,
  SAMPLE_BUSINESS,
  SAMPLE_STORE_ID,
} from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types/pos";
import { Scan, Search, ShoppingCart, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

const DISPLAY_CATEGORIES = CATEGORIES.filter((c) => c !== "All");

export function POS() {
  const { data: products = [], isLoading } = useGetAllProducts();
  const createBill = useCreateBill();

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [discountType, setDiscountType] = useState<Variant_flat_percentage>(
    Variant_flat_percentage.flat,
  );
  const [discount, setDiscount] = useState(0);
  const [roundOff, setRoundOff] = useState(false);

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [completedBill, setCompletedBill] = useState<Bill | null>(null);
  const [addProductBarcode, setAddProductBarcode] = useState("");
  const [addProductDialogOpen, setAddProductDialogOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(p.barcode).includes(searchQuery);
      const matchesCategory =
        selectedCategory === "All" || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const addToCart = useCallback((product: Product) => {
    setCartItems((prev) => {
      const existing = prev.findIndex(
        (i) => i.product.barcode === product.barcode,
      );
      if (existing >= 0) {
        return prev.map((item, idx) =>
          idx === existing ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1, productIndex: prev.length }];
    });
    toast.success(`${product.name} added to cart`, { duration: 1500 });
  }, []);

  const updateQty = useCallback((idx: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item, i) =>
          i === idx
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((idx: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    const breakdown = calculateGSTBreakdown(
      cartItems,
      discountType,
      discount,
      roundOff,
    );

    const billInput = {
      customerName,
      customerPhone,
      storeId: SAMPLE_STORE_ID,
      discountType,
      discount: rupeesToPaise(breakdown.discountAmount),
      items: cartItems.map((item) => ({
        productId: item.product.barcode,
        quantity: BigInt(item.quantity),
        price: item.product.price,
        gstPercent: item.product.gstPercent,
      })),
      roundOff,
    };

    try {
      const bill = await createBill.mutateAsync(billInput);
      setCompletedBill(bill);
      setInvoiceOpen(true);
      setCartItems([]);
      setCustomerName("");
      setCustomerPhone("");
      setDiscount(0);
      setRoundOff(false);
      setCartOpen(false);
      toast.success("Bill created successfully!");
    } catch {
      toast.error("Failed to create bill. Please try again.");
    }
  };

  const handleProductFoundFromScan = (product: Product) => {
    addToCart(product);
    setScannerOpen(false);
  };

  const handleProductNotFound = (barcode: string) => {
    setAddProductBarcode(barcode);
    setAddProductDialogOpen(true);
    setScannerOpen(false);
  };

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="h-full flex flex-col"
      data-ocid="pos.page"
    >
      {/* Main POS layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Product grid */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Search + filters */}
          <div className="p-3 border-b border-border space-y-2 bg-card">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products or barcode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
                data-ocid="pos.search.input"
              />
            </div>
            {/* Category filter */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {["All", ...DISPLAY_CATEGORIES].map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors",
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent",
                  )}
                  data-ocid="pos.category.tab"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product grid */}
          <div className="flex-1 overflow-y-auto p-3">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Array(8)
                  .fill(0)
                  .map((_v, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: loading skeleton placeholders
                    <Skeleton key={i} className="h-40 rounded-xl" />
                  ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-12 gap-3"
                data-ocid="pos.empty_state"
              >
                <Search className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-muted-foreground">No products found</p>
                {searchQuery && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear search
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={String(product.barcode)}
                    product={product}
                    onAdd={addToCart}
                    index={idx + 1}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Cart (desktop) */}
        <div className="hidden lg:flex flex-col w-80 xl:w-96 border-l border-border bg-card">
          <CartDrawer
            items={cartItems}
            customerName={customerName}
            customerPhone={customerPhone}
            discountType={discountType}
            discount={discount}
            roundOff={roundOff}
            onUpdateQty={updateQty}
            onRemove={removeItem}
            onCustomerNameChange={setCustomerName}
            onCustomerPhoneChange={setCustomerPhone}
            onDiscountTypeChange={setDiscountType}
            onDiscountChange={setDiscount}
            onRoundOffChange={setRoundOff}
            onCheckout={handleCheckout}
            isCheckingOut={createBill.isPending}
          />
        </div>
      </div>

      {/* Mobile: FAB for scanner + Cart button */}
      <div className="lg:hidden fixed bottom-20 right-4 flex flex-col gap-2 z-30">
        {/* Cart FAB */}
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="w-12 h-12 rounded-full bg-card border border-border shadow-elevated flex items-center justify-center relative"
          data-ocid="pos.cart.open_modal_button"
        >
          <ShoppingCart className="h-5 w-5 text-foreground" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
              {totalItems > 9 ? "9+" : totalItems}
            </span>
          )}
        </button>

        {/* Scanner FAB */}
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-elevated flex items-center justify-center"
          data-ocid="pos.scan.open_modal_button"
        >
          <Scan className="h-6 w-6" />
        </button>
      </div>

      {/* Desktop scanner button */}
      <div className="hidden lg:block fixed bottom-6 right-[360px] xl:right-[420px] z-30">
        <Button
          size="lg"
          className="rounded-full h-12 px-5 shadow-elevated"
          onClick={() => setScannerOpen(true)}
          data-ocid="pos.scan_desktop.button"
        >
          <Scan className="h-5 w-5 mr-2" /> Scan Barcode
        </Button>
      </div>

      {/* Mobile Cart Drawer */}
      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent
          side="bottom"
          className="h-[85vh] p-0"
          data-ocid="cart.sheet"
        >
          <CartDrawer
            items={cartItems}
            customerName={customerName}
            customerPhone={customerPhone}
            discountType={discountType}
            discount={discount}
            roundOff={roundOff}
            onUpdateQty={updateQty}
            onRemove={removeItem}
            onCustomerNameChange={setCustomerName}
            onCustomerPhoneChange={setCustomerPhone}
            onDiscountTypeChange={setDiscountType}
            onDiscountChange={setDiscount}
            onRoundOffChange={setRoundOff}
            onCheckout={handleCheckout}
            isCheckingOut={createBill.isPending}
            onClose={() => setCartOpen(false)}
            showClose
          />
        </SheetContent>
      </Sheet>

      {/* Barcode Scanner */}
      <BarcodeScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onProductFound={handleProductFoundFromScan}
        onProductNotFound={handleProductNotFound}
        products={products}
      />

      {/* Product Not Found Dialog */}
      <Dialog
        open={addProductDialogOpen}
        onOpenChange={setAddProductDialogOpen}
      >
        <DialogContent data-ocid="pos.product_not_found.dialog">
          <DialogHeader>
            <DialogTitle>Product Not Found</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Barcode{" "}
              <code className="font-mono bg-muted px-1 rounded">
                {addProductBarcode}
              </code>{" "}
              is not registered.
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  setAddProductDialogOpen(false);
                }}
                data-ocid="pos.add_product.confirm_button"
              >
                Add New Product
              </Button>
              <Button
                variant="outline"
                onClick={() => setAddProductDialogOpen(false)}
                data-ocid="pos.add_product.cancel_button"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Modal */}
      {completedBill && (
        <Sheet open={invoiceOpen} onOpenChange={setInvoiceOpen}>
          <SheetContent
            side="right"
            className="w-full sm:w-[600px] p-0 overflow-auto"
            data-ocid="invoice.sheet"
          >
            <GSTInvoice
              bill={completedBill}
              products={products}
              businessSettings={SAMPLE_BUSINESS}
              onClose={() => setInvoiceOpen(false)}
            />
          </SheetContent>
        </Sheet>
      )}
    </motion.div>
  );
}
