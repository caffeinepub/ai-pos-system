// Sample data for demo/testing
import type { Product } from "@/backend";
import { Variant_admin_staff } from "@/backend";

export const SAMPLE_STORE_ID = BigInt(1);

export const sampleProducts: Product[] = [
  {
    name: "Aashirvaad Atta 5kg",
    barcode: BigInt(8901030544811),
    category: "Grocery",
    price: BigInt(27500), // ₹275
    costPrice: BigInt(24000), // ₹240
    gstPercent: BigInt(5),
    hsnCode: "1101",
    stockQty: BigInt(45),
    lowStockThreshold: BigInt(10),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Amul Butter 500g",
    barcode: BigInt(8901063085817),
    category: "Dairy",
    price: BigInt(26000), // ₹260
    costPrice: BigInt(24000),
    gstPercent: BigInt(5),
    hsnCode: "0405",
    stockQty: BigInt(8),
    lowStockThreshold: BigInt(10),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Tata Salt 1kg",
    barcode: BigInt(8901069047932),
    category: "Grocery",
    price: BigInt(2800), // ₹28
    costPrice: BigInt(2400),
    gstPercent: BigInt(0),
    hsnCode: "2501",
    stockQty: BigInt(120),
    lowStockThreshold: BigInt(20),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Parle-G Biscuits 800g",
    barcode: BigInt(8901719112001),
    category: "Snacks",
    price: BigInt(8000), // ₹80
    costPrice: BigInt(7000),
    gstPercent: BigInt(12),
    hsnCode: "1905",
    stockQty: BigInt(5),
    lowStockThreshold: BigInt(15),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Maggi Noodles 12-pack",
    barcode: BigInt(8901058851826),
    category: "Snacks",
    price: BigInt(14400), // ₹144
    costPrice: BigInt(13000),
    gstPercent: BigInt(12),
    hsnCode: "1902",
    stockQty: BigInt(30),
    lowStockThreshold: BigInt(10),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Dettol Handwash 500ml",
    barcode: BigInt(8901388052219),
    category: "Personal Care",
    price: BigInt(19500), // ₹195
    costPrice: BigInt(17000),
    gstPercent: BigInt(18),
    hsnCode: "3401",
    stockQty: BigInt(25),
    lowStockThreshold: BigInt(8),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Crocin Advance 10 Tabs",
    barcode: BigInt(8901314014131),
    category: "Pharmacy",
    price: BigInt(3200), // ₹32
    costPrice: BigInt(2800),
    gstPercent: BigInt(12),
    hsnCode: "3004",
    stockQty: BigInt(0),
    lowStockThreshold: BigInt(20),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Fortune Sunflower Oil 1L",
    barcode: BigInt(8901012094568),
    category: "Grocery",
    price: BigInt(17500), // ₹175
    costPrice: BigInt(16000),
    gstPercent: BigInt(5),
    hsnCode: "1512",
    stockQty: BigInt(18),
    lowStockThreshold: BigInt(10),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Colgate MaxFresh 150g",
    barcode: BigInt(8714789789456),
    category: "Personal Care",
    price: BigInt(9500), // ₹95
    costPrice: BigInt(8200),
    gstPercent: BigInt(18),
    hsnCode: "3306",
    stockQty: BigInt(40),
    lowStockThreshold: BigInt(12),
    storeId: SAMPLE_STORE_ID,
  },
  {
    name: "Bournvita 1kg Jar",
    barcode: BigInt(8901063005012),
    category: "Beverages",
    price: BigInt(49000), // ₹490
    costPrice: BigInt(44000),
    gstPercent: BigInt(18),
    hsnCode: "1806",
    stockQty: BigInt(12),
    lowStockThreshold: BigInt(5),
    storeId: SAMPLE_STORE_ID,
  },
];

export const SAMPLE_BUSINESS = {
  shopName: "Sharma General Store",
  address: "Shop No. 12, MG Road, Pune, Maharashtra 411001",
  gstin: "27AABCS1429B1Z6",
  phone: "+91 98765 43210",
  logoUrl: "",
};

export const CATEGORIES = [
  "All",
  "Grocery",
  "Dairy",
  "Snacks",
  "Beverages",
  "Personal Care",
  "Pharmacy",
  "Stationery",
  "Electronics",
  "Other",
];

// Sample sales data for charts (last 7 days in rupees)
export const SAMPLE_WEEKLY_SALES = [
  { day: "Mon", sales: 12400, orders: 18 },
  { day: "Tue", sales: 18900, orders: 27 },
  { day: "Wed", sales: 15200, orders: 22 },
  { day: "Thu", sales: 22100, orders: 31 },
  { day: "Fri", sales: 28600, orders: 42 },
  { day: "Sat", sales: 35800, orders: 54 },
  { day: "Sun", sales: 19300, orders: 28 },
];

export const SAMPLE_MONTHLY_SALES = [
  { month: "Oct", sales: 285000, orders: 420 },
  { month: "Nov", sales: 312000, orders: 468 },
  { month: "Dec", sales: 398000, orders: 586 },
  { month: "Jan", sales: 265000, orders: 392 },
  { month: "Feb", sales: 310000, orders: 451 },
  { month: "Mar", sales: 342000, orders: 503 },
];

export const SAMPLE_RECENT_BILLS = [
  {
    id: 1,
    customer: "Raj Sharma",
    amount: 2450,
    items: 5,
    status: "paid" as const,
    date: "2 Apr 2026",
  },
  {
    id: 2,
    customer: "Priya Patel",
    amount: 1820,
    items: 3,
    status: "paid" as const,
    date: "2 Apr 2026",
  },
  {
    id: 3,
    customer: "Walk-in",
    amount: 680,
    items: 2,
    status: "paid" as const,
    date: "2 Apr 2026",
  },
  {
    id: 4,
    customer: "Suresh Kumar",
    amount: 5600,
    items: 8,
    status: "paid" as const,
    date: "1 Apr 2026",
  },
  {
    id: 5,
    customer: "Anita Singh",
    amount: 1240,
    items: 4,
    status: "paid" as const,
    date: "1 Apr 2026",
  },
];
