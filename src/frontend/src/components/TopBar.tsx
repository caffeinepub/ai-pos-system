import type { UserProfile } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { cn } from "@/lib/utils";
import type { Page } from "@/types/pos";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronDown,
  LogOut,
  Moon,
  Sparkles,
  Sun,
  User,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useTheme } from "next-themes";

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  pos: "POS Terminal",
  products: "Products",
  inventory: "Inventory",
  reports: "Reports & Analytics",
  settings: "Settings",
};

interface TopBarProps {
  currentPage: Page;
  isOnline: boolean;
  userProfile: UserProfile | null;
  onAIToggle: () => void;
  aiOpen: boolean;
  lowStockCount: number;
}

export function TopBar({
  currentPage,
  isOnline,
  userProfile,
  onAIToggle,
  aiOpen,
  lowStockCount,
}: TopBarProps) {
  const { theme, setTheme } = useTheme();
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const displayName =
    userProfile?.name ||
    identity?.getPrincipal().toString().slice(0, 12) ||
    "User";
  const role = userProfile?.role || "staff";

  return (
    <header className="fixed top-0 left-0 right-0 md:left-16 h-16 bg-card border-b border-border z-20 flex items-center px-4 gap-3">
      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold text-foreground truncate">
          {PAGE_TITLES[currentPage]}
        </h1>
        <p className="text-xs text-muted-foreground hidden sm:block">
          Sharma General Store
        </p>
      </div>

      {/* Online/offline indicator */}
      <div
        className={cn(
          "flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium",
          isOnline
            ? "bg-success/10 text-success"
            : "bg-destructive/10 text-destructive",
        )}
        data-ocid="status.toggle"
      >
        {isOnline ? (
          <Wifi className="h-3 w-3" />
        ) : (
          <WifiOff className="h-3 w-3" />
        )}
        <span className="hidden sm:inline">
          {isOnline ? "Online" : "Offline"}
        </span>
      </div>

      {/* Low stock alert */}
      {lowStockCount > 0 && (
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          data-ocid="topbar.notification_button"
        >
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-[10px] bg-destructive text-destructive-foreground flex items-center justify-center">
            {lowStockCount}
          </Badge>
        </Button>
      )}

      {/* AI Toggle */}
      <Button
        variant={aiOpen ? "default" : "outline"}
        size="icon"
        onClick={onAIToggle}
        data-ocid="topbar.ai_toggle.button"
        className="relative"
      >
        <Sparkles className="h-5 w-5" />
      </Button>

      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        data-ocid="topbar.theme.toggle"
      >
        {theme === "dark" ? (
          <Sun className="h-5 w-5" />
        ) : (
          <Moon className="h-5 w-5" />
        )}
      </Button>

      {/* User chip */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-medium hover:bg-accent transition-colors"
            data-ocid="topbar.user.button"
          >
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <User className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="hidden sm:block max-w-[100px] truncate">
              {displayName}
            </span>
            <Badge
              variant="secondary"
              className={cn(
                "hidden sm:inline-flex text-[10px] capitalize",
                role === "admin"
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {role}
            </Badge>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <div className="px-2 py-1.5">
            <p className="text-sm font-medium">{displayName}</p>
            <p className="text-xs text-muted-foreground capitalize">{role}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleLogout}
            className="text-destructive focus:text-destructive"
            data-ocid="topbar.logout.button"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
