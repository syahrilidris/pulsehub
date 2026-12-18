import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  label,
  tone = "default",
  className,
}: {
  value: number;
  label: string;
  tone?: "default" | "warning" | "danger" | "success";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const color = {
    default: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
  }[tone];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div className={cn("h-full rounded-full transition-[width]", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}
