// POS Type Definitions
import type {
  Bill,
  BillItem,
  Product,
  Variant_flat_percentage,
} from "@/backend";

export interface CartItem {
  product: Product;
  quantity: number;
  productIndex: number; // index in products array for identification
}

export interface CartState {
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  discountType: Variant_flat_percentage;
  discount: number;
  roundOff: boolean;
}

export interface InvoiceData {
  bill: Bill;
  products: Product[];
  businessSettings: {
    shopName: string;
    address: string;
    gstin: string;
    phone: string;
    logoUrl: string;
  };
}

export interface GSTBreakdown {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  total: number;
  roundOffAmount: number;
}

export type Page =
  | "dashboard"
  | "pos"
  | "products"
  | "inventory"
  | "reports"
  | "settings";

export type UserRoleLocal = "admin" | "staff";

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface SampleBill {
  id: number;
  date: string;
  customer: string;
  amount: number;
  items: number;
  status: "paid" | "pending";
}
