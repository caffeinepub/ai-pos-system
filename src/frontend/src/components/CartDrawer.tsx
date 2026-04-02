import type { Variant_flat_percentage } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { calculateGSTBreakdown, formatINR } from "@/lib/gst";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types/pos";
import {
  IndianRupee,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";

interface CartDrawerProps {
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  discountType: Variant_flat_percentage;
  discount: number;
  roundOff: boolean;
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  onCustomerNameChange: (v: string) => void;
  onCustomerPhoneChange: (v: string) => void;
  onDiscountTypeChange: (v: Variant_flat_percentage) => void;
  onDiscountChange: (v: number) => void;
  onRoundOffChange: (v: boolean) => void;
  onCheckout: () => void;
  isCheckingOut: boolean;
  onClose?: () => void;
  showClose?: boolean;
}

export function CartDrawer({
  items,
  customerName,
  customerPhone,
  discountType,
  discount,
  roundOff,
  onUpdateQty,
  onRemove,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onDiscountTypeChange,
  onDiscountChange,
  onRoundOffChange,
  onCheckout,
  isCheckingOut,
  onClose,
  showClose,
}: CartDrawerProps) {
  const breakdown = calculateGSTBreakdown(
    items,
    discountType,
    discount,
    roundOff,
  );

  return (
    <div className="flex flex-col h-full" data-ocid="cart.panel">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Cart</h2>
          {items.length > 0 && (
            <Badge className="bg-primary/10 text-primary">{items.length}</Badge>
          )}
        </div>
        {showClose && onClose && (
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div
          className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center"
          data-ocid="cart.empty_state"
        >
          <ShoppingBag className="h-12 w-12 text-muted-foreground/30" />
          <p className="text-muted-foreground font-medium">Cart is empty</p>
          <p className="text-xs text-muted-foreground">
            Add products to start billing
          </p>
        </div>
      ) : (
        <>
          {/* Items list */}
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {items.map((item, idx) => (
                <div
                  key={`${String(item.product.barcode)}-${idx}`}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
                  data-ocid={`cart.item.${idx + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatINR(item.product.price)} × {item.quantity}
                    </p>
                  </div>
                  {/* Qty controls */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(idx, -1)}
                      className="w-6 h-6 rounded-full bg-muted flex items-center justify-center hover:bg-accent transition-colors"
                      data-ocid={`cart.decrement.${idx + 1}`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(idx, 1)}
                      className="w-6 h-6 rounded-full bg-muted flex items-center justify-center hover:bg-accent transition-colors"
                      data-ocid={`cart.increment.${idx + 1}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  {/* Item total */}
                  <span className="text-sm font-semibold w-16 text-right">
                    {formatINR(item.product.price * BigInt(item.quantity))}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(idx)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                    data-ocid={`cart.delete_button.${idx + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Customer details */}
          <div className="px-3 py-2 border-t border-border space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Customer (Optional)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Customer name"
                value={customerName}
                onChange={(e) => onCustomerNameChange(e.target.value)}
                className="h-8 text-sm"
                data-ocid="cart.customer_name.input"
              />
              <Input
                placeholder="Phone number"
                value={customerPhone}
                onChange={(e) => onCustomerPhoneChange(e.target.value)}
                className="h-8 text-sm"
                type="tel"
                data-ocid="cart.customer_phone.input"
              />
            </div>
          </div>

          {/* Discount */}
          <div className="px-3 py-2 border-t border-border space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Discount
            </p>
            <div className="flex gap-2">
              <Select
                value={discountType}
                onValueChange={(v) =>
                  onDiscountTypeChange(v as Variant_flat_percentage)
                }
              >
                <SelectTrigger
                  className="w-28 h-8 text-xs"
                  data-ocid="cart.discount_type.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="flat">Flat ₹</SelectItem>
                  <SelectItem value="percentage">% Off</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                min={0}
                max={discountType === "percentage" ? 100 : undefined}
                value={discount || ""}
                onChange={(e) => onDiscountChange(Number(e.target.value))}
                placeholder={discountType === "flat" ? "0.00" : "0%"}
                className="h-8 text-sm flex-1"
                data-ocid="cart.discount.input"
              />
            </div>
          </div>

          {/* GST Breakdown */}
          <div className="px-3 py-2 border-t border-border space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>₹{breakdown.subtotal.toFixed(2)}</span>
            </div>
            {breakdown.discountAmount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span>-₹{breakdown.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>CGST</span>
              <span>₹{breakdown.cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>SGST</span>
              <span>₹{breakdown.sgst.toFixed(2)}</span>
            </div>

            {/* Round off */}
            <div className="flex items-center justify-between">
              <Label
                className="text-muted-foreground text-xs flex items-center gap-2"
                htmlFor="roundoff"
              >
                Round Off
              </Label>
              <div className="flex items-center gap-2">
                {roundOff && breakdown.roundOffAmount !== 0 && (
                  <span className="text-xs text-muted-foreground">
                    {breakdown.roundOffAmount > 0 ? "+" : ""}
                    {breakdown.roundOffAmount.toFixed(2)}
                  </span>
                )}
                <Switch
                  id="roundoff"
                  checked={roundOff}
                  onCheckedChange={onRoundOffChange}
                  data-ocid="cart.roundoff.switch"
                />
              </div>
            </div>

            <Separator className="my-1" />
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span className="text-primary flex items-center gap-0.5">
                <IndianRupee className="h-4 w-4" />
                {breakdown.total.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Checkout button */}
          <div className="p-3 pt-0">
            <Button
              className="w-full h-11 text-base font-semibold"
              onClick={onCheckout}
              disabled={isCheckingOut || items.length === 0}
              data-ocid="cart.checkout.primary_button"
            >
              {isCheckingOut ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⟳</span> Processing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <IndianRupee className="h-4 w-4" />
                  Checkout — ₹{breakdown.total.toFixed(2)}
                </span>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
