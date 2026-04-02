import type { Product } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/gst";
import { getStockStatus } from "@/lib/gst";
import { cn } from "@/lib/utils";
import { AlertTriangle, Plus } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  index: number;
}

export function ProductCard({ product, onAdd, index }: ProductCardProps) {
  const stockStatus = getStockStatus(
    product.stockQty,
    product.lowStockThreshold,
  );
  const isOutOfStock = stockStatus === "critical";

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-xl p-3 flex flex-col gap-2 transition-all hover:shadow-card cursor-pointer group",
        isOutOfStock && "opacity-60",
      )}
      data-ocid={`products.item.${index}`}
    >
      {/* Product icon placeholder */}
      <div className="h-16 rounded-lg bg-muted flex items-center justify-center text-2xl">
        {getCategoryEmoji(product.category)}
      </div>

      <div className="flex-1">
        <p className="text-xs font-semibold leading-tight line-clamp-2 mb-0.5">
          {product.name}
        </p>
        <p className="text-xs text-muted-foreground">{product.category}</p>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-foreground">
          {formatINR(product.price)}
        </span>
        {stockStatus === "low" && (
          <span title="Low stock">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" />
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-1">
        <Badge
          variant="secondary"
          className={cn(
            "text-[10px] px-1.5",
            stockStatus === "ok" && "bg-success/10 text-success",
            stockStatus === "low" && "bg-warning/10 text-warning",
            stockStatus === "critical" && "bg-destructive/10 text-destructive",
          )}
        >
          {isOutOfStock ? "Out of Stock" : `Stock: ${product.stockQty}`}
        </Badge>
        <Button
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onAdd(product);
          }}
          disabled={isOutOfStock}
          data-ocid={`products.add_button.${index}`}
        >
          <Plus className="h-3 w-3 mr-0.5" /> Add
        </Button>
      </div>
    </div>
  );
}

function getCategoryEmoji(category: string): string {
  const map: Record<string, string> = {
    Grocery: "🌾",
    Dairy: "🥛",
    Snacks: "🍪",
    Beverages: "☕",
    "Personal Care": "🧔",
    Pharmacy: "💊",
    Stationery: "📝",
    Electronics: "🔋",
    Other: "📦",
  };
  return map[category] || "📦";
}
