import type { Variant_flat_percentage } from "@/backend";
// GST calculation utilities for Indian POS
import type { CartItem, CartState, GSTBreakdown } from "@/types/pos";

// Convert paise to rupees
export function paiseToRupees(paise: bigint | number): number {
  return Number(paise) / 100;
}

// Convert rupees to paise
export function rupeesToPaise(rupees: number): bigint {
  return BigInt(Math.round(rupees * 100));
}

// Format as Indian Rupee
export function formatINR(paise: bigint | number): string {
  const rupees = paiseToRupees(paise);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

// Format compact number
export function formatCompactINR(paise: bigint | number): string {
  const rupees = paiseToRupees(paise);
  if (rupees >= 100000) {
    return `₹${(rupees / 100000).toFixed(1)}L`;
  }
  if (rupees >= 1000) {
    return `₹${(rupees / 1000).toFixed(1)}K`;
  }
  return `₹${rupees.toFixed(0)}`;
}

// Calculate GST breakdown for cart
export function calculateGSTBreakdown(
  items: CartItem[],
  discountType: Variant_flat_percentage,
  discountValue: number,
  applyRoundOff: boolean,
): GSTBreakdown {
  // Calculate subtotal (sum of price * qty in rupees)
  const subtotal = items.reduce((sum, item) => {
    return sum + paiseToRupees(item.product.price) * item.quantity;
  }, 0);

  // Calculate discount amount
  let discountAmount = 0;
  if (discountType === "flat") {
    discountAmount = Math.min(discountValue, subtotal);
  } else {
    discountAmount = (subtotal * Math.min(discountValue, 100)) / 100;
  }

  const taxableAmount = subtotal - discountAmount;

  // Calculate GST per item
  let totalTax = 0;
  for (const item of items) {
    const itemTotal = paiseToRupees(item.product.price) * item.quantity;
    const itemDiscount =
      subtotal > 0 ? (itemTotal / subtotal) * discountAmount : 0;
    const itemTaxable = itemTotal - itemDiscount;
    const gstRate = Number(item.product.gstPercent) / 100;
    totalTax += itemTaxable * gstRate;
  }

  const cgst = totalTax / 2;
  const sgst = totalTax / 2;
  const preRoundTotal = taxableAmount + totalTax;

  let roundOffAmount = 0;
  let total = preRoundTotal;
  if (applyRoundOff) {
    const rounded = Math.round(preRoundTotal);
    roundOffAmount = rounded - preRoundTotal;
    total = rounded;
  }

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    cgst,
    sgst,
    total,
    roundOffAmount,
  };
}

// Generate invoice number
export function generateInvoiceNumber(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `INV-${year}${month}${day}-${rand}`;
}

// Auto-generate barcode
export function generateBarcode(): bigint {
  const timestamp = Date.now();
  const rand = Math.floor(Math.random() * 1000);
  return BigInt(`${timestamp}${rand}`.slice(0, 13));
}

// Format date for display
export function formatDate(timestamp: bigint | number | Date): string {
  const date =
    timestamp instanceof Date
      ? timestamp
      : new Date(
          typeof timestamp === "bigint"
            ? Number(timestamp) / 1_000_000
            : Number(timestamp),
        );
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

// Format date short
export function formatDateShort(timestamp: bigint | number | Date): string {
  const date =
    timestamp instanceof Date
      ? timestamp
      : new Date(
          typeof timestamp === "bigint"
            ? Number(timestamp) / 1_000_000
            : Number(timestamp),
        );
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

// Get stock status
export function getStockStatus(
  qty: bigint,
  threshold: bigint,
): "ok" | "low" | "critical" {
  const q = Number(qty);
  const t = Number(threshold);
  if (q <= 0) return "critical";
  if (q <= t) return "low";
  return "ok";
}
