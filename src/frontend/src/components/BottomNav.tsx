import { cn } from "@/lib/utils";
import type { Page } from "@/types/pos";
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
} from "lucide-react";

interface BottomNavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isAdmin: boolean;
}

const NAV_ITEMS = [
  {
    id: "dashboard" as Page,
    label: "Dashboard",
    Icon: LayoutDashboard,
    adminOnly: false,
  },
  { id: "pos" as Page, label: "POS", Icon: ShoppingCart, adminOnly: false },
  { id: "products" as Page, label: "Products", Icon: Package, adminOnly: true },
  {
    id: "inventory" as Page,
    label: "Inventory",
    Icon: Boxes,
    adminOnly: false,
  },
  { id: "reports" as Page, label: "Reports", Icon: BarChart3, adminOnly: true },
  {
    id: "settings" as Page,
    label: "Settings",
    Icon: Settings,
    adminOnly: true,
  },
];

export function BottomNav({
  currentPage,
  onNavigate,
  isAdmin,
}: BottomNavProps) {
  const visibleItems = NAV_ITEMS.filter((item) => isAdmin || !item.adminOnly);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16">
        {visibleItems.map(({ id, label, Icon }) => {
          const active = currentPage === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.tab`}
              onClick={() => onNavigate(id)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1 min-w-[56px] relative transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full" />
              )}
              <Icon className={cn("h-5 w-5", active && "stroke-[2.5]")} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
