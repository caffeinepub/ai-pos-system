import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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

interface SidebarProps {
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

export function Sidebar({ currentPage, onNavigate, isAdmin }: SidebarProps) {
  const visibleItems = NAV_ITEMS.filter((item) => isAdmin || !item.adminOnly);

  return (
    <TooltipProvider delayDuration={0}>
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-16 bg-sidebar border-r border-sidebar-border z-30">
        {/* Logo area */}
        <div className="h-16 flex items-center justify-center border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <ShoppingCart className="h-4 w-4 text-primary-foreground" />
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 flex flex-col items-center py-4 gap-1">
          {visibleItems.map(({ id, label, Icon }) => {
            const active = currentPage === id;
            return (
              <Tooltip key={id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    data-ocid={`nav.${id}.tab`}
                    onClick={() => onNavigate(id)}
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center transition-all relative",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-sidebar-primary rounded-full -ml-0.5" />
                    )}
                    <Icon className="h-5 w-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-sm">
                  {label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>
      </aside>
    </TooltipProvider>
  );
}
