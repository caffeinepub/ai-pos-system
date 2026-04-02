import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Store {
    id: bigint;
    name: string;
    logoUrl: string;
    gstin: string;
    address: string;
    phone: string;
}
export interface ProductInput {
    lowStockThreshold: bigint;
    stockQty: bigint;
    storeId: bigint;
    name: string;
    gstPercent: bigint;
    hsnCode: string;
    category: string;
    price: bigint;
    costPrice: bigint;
}
export interface BusinessSettings {
    logoUrl: string;
    gstin: string;
    address: string;
    shopName: string;
    phone: string;
}
export type Time = bigint;
export interface PosUser {
    username: string;
    storeId: bigint;
    name: string;
    role: Variant_admin_staff;
}
export interface CategoryReport {
    sales: bigint;
    quantity: bigint;
    category: string;
}
export interface BillItem {
    gstPercent: bigint;
    productId: bigint;
    quantity: bigint;
    price: bigint;
}
export interface BillInput {
    customerName: string;
    customerPhone: string;
    storeId: bigint;
    discountType: Variant_flat_percentage;
    discount: bigint;
    items: Array<BillItem>;
    roundOff: boolean;
}
export interface Bill {
    id: bigint;
    customerName: string;
    total: bigint;
    customerPhone: string;
    cgst: bigint;
    storeId: bigint;
    discountType: Variant_flat_percentage;
    sgst: bigint;
    timestamp: Time;
    discount: bigint;
    items: Array<BillItem>;
    roundOff: boolean;
}
export interface Product {
    lowStockThreshold: bigint;
    stockQty: bigint;
    storeId: bigint;
    name: string;
    gstPercent: bigint;
    hsnCode: string;
    barcode: bigint;
    category: string;
    price: bigint;
    costPrice: bigint;
}
export interface UserProfile {
    storeId: bigint;
    name: string;
    role: Variant_admin_staff;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_admin_staff {
    admin = "admin",
    staff = "staff"
}
export enum Variant_flat_percentage {
    flat = "flat",
    percentage = "percentage"
}
export interface backendInterface {
    addProduct(input: ProductInput): Promise<void>;
    addStore(input: {
        name: string;
        logoUrl: string;
        gstin: string;
        address: string;
        phone: string;
    }): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBill(input: BillInput): Promise<Bill>;
    createUser(input: {
        username: string;
        storeId: bigint;
        name: string;
        role: Variant_admin_staff;
    }): Promise<void>;
    findProductByBarcode(barcode: bigint): Promise<Product | null>;
    getAllProducts(): Promise<Array<Product>>;
    getAllStores(): Promise<Array<Store>>;
    getBill(billId: bigint): Promise<Bill>;
    getBillsByCustomer(phone: string): Promise<Array<Bill>>;
    getBusinessSettings(): Promise<BusinessSettings>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategoryWiseSales(): Promise<Array<CategoryReport>>;
    getDailySalesTotals(timestamp: Time): Promise<bigint>;
    getDefaultGstPercent(): Promise<bigint>;
    getInventoryReport(): Promise<Array<Product>>;
    getLowStockProducts(): Promise<Array<Product>>;
    getProduct(productId: bigint): Promise<Product>;
    getProductsByCategory(category: string): Promise<Array<Product>>;
    getStore(storeId: bigint): Promise<Store>;
    getTopSellingProducts(): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUsersByStore(storeId: bigint): Promise<Array<PosUser>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBusinessSettings(input: {
        logoUrl: string;
        gstin: string;
        address: string;
        shopName: string;
        phone: string;
    }): Promise<void>;
    updateDefaultGstPercent(percent: bigint): Promise<void>;
    updateProduct(productId: bigint, input: ProductInput): Promise<void>;
    updateStore(storeId: bigint, input: {
        name: string;
        logoUrl: string;
        gstin: string;
        address: string;
        phone: string;
    }): Promise<void>;
}
