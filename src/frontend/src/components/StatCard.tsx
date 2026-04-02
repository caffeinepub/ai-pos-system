import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  badge?: string;
  badgeVariant?: "success" | "warning" | "error" | "info" | "default";
  icon?: React.ReactNode;
  trend?: string;
  isLoading?: boolean;
  ocid?: string;
}

const BADGE_STYLES = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  error: "bg-destructive/10 text-destructive",
  info: "bg-primary/10 text-primary",
  default: "bg-muted text-muted-foreground",
};

export function StatCard({
  title,
  value,
  badge,
  badgeVariant = "default",
  icon,
  trend,
  isLoading,
  ocid,
}: StatCardProps) {
  if (isLoading) {
    return (
      <Card className="border border-border shadow-card">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start justify-between mb-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-12 rounded-full" />
          </div>
          <Skeleton className="h-8 w-32 mb-1" />
          <Skeleton className="h-3 w-20" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className="border border-border shadow-card hover:shadow-elevated transition-shadow"
      data-ocid={ocid}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {badge && (
            <span
              className={cn(
                "text-[11px] font-semibold px-2 py-0.5 rounded-full",
                BADGE_STYLES[badgeVariant],
              )}
            >
              {badge}
            </span>
          )}
        </div>
        <div className="flex items-end gap-2">
          <p className="text-2xl sm:text-3xl font-bold text-foreground leading-none">
            {value}
          </p>
          {icon && <div className="mb-0.5 text-muted-foreground">{icon}</div>}
        </div>
        {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
      </CardContent>
    </Card>
  );
}
