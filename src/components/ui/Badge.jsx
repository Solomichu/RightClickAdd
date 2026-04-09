import { cn } from "../../lib/utils";

const variants = {
  default: "bg-[var(--badge-bg)] text-[var(--badge-text)]",
  accent: "bg-[var(--accent-dim)] text-[var(--accent)]",
  warning: "bg-amber-500/8 text-amber-500",
};

export function Badge({ children, variant = "default", className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-1.5 py-px text-[10px] font-medium rounded-sm",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
