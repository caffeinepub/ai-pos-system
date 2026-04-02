# AI POS System

## Current State
New project — no existing application files.

## Requested Changes (Diff)

### Add
- Full-stack AI-powered POS system for small businesses in India
- Mobile-first React + TypeScript + Tailwind + shadcn/ui frontend
- Motoko backend on Internet Computer with 4 canisters: Products, Billing, Users, Analytics
- 11 feature phases fully implemented

### Modify
N/A — new project

### Remove
N/A — new project

## Implementation Plan

### Backend (Motoko)
- `ProductCanister`: addProduct, getProducts, updateProduct, deleteProduct, scanProduct — stable HashMap storage
- `BillingCanister`: generateBill, getBills, getBillById — invoice number auto-generation, stable storage
- `UserCanister`: login, getUserRole, updateUser — Admin/Staff roles, stable storage
- `AnalyticsCanister`: getDailySales, getTopProducts, getInventoryReport — computed from billing/product data

### Frontend Pages (6)
1. **Dashboard** — daily stats cards (sales, orders, low stock), mini charts, recent transactions
2. **POS Screen** — product grid, barcode scanner (jsQR via CDN), cart drawer, GST calculations, checkout flow
3. **Products** — CRUD table, add/edit dialog, CSV import, barcode auto-gen, category filter/search
4. **Inventory** — stock levels, low stock alerts, stock adjustment, purchase tracking, inventory value
5. **Reports** — Recharts: daily/weekly/monthly charts, top products, revenue vs profit, category breakdown
6. **Settings** — business details, GST config, invoice template, theme, user management, API keys

### Cross-cutting Features
- Role-based access: Admin full access, Staff POS+billing only
- Login screen with Admin/Staff role selection
- GST invoice: CGST+SGST per item, HSN codes, printable A4+thermal formats
- WhatsApp share (wa.me), QR code on bill
- AI assistant panel (OpenAI/Gemini API key from settings), Web Speech API voice commands
- Offline support: IndexedDB via idb library, sync queue, online/offline indicator
- Dark/light theme toggle (fully implemented)
- Bottom navigation bar (mobile), sidebar nav (desktop)
- Framer Motion page transitions
- Floating action button for quick barcode scan
- Loading skeletons, empty states
- Multi-store selector in header
- Customer loyalty points display
