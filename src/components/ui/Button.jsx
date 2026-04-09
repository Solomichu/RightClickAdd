import { cn } from "../../lib/utils";

const variants = {
  primary:
    "bg-[var(--accent)] text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]",
  danger:
    "bg-[var(--danger-dim)] text-[var(--danger)] hover:brightness-110",
};

const sizes = {
  sm: "px-3 py-1 text-xs rounded-[4px]",
  md: "px-4 py-1.5 text-sm rounded-[4px]",
};

export function Button({
  children,
  variant = "ghost",
  size = "md",
  className,
  ...props
}) {
  return (
    <button
      className={cn(
        "font-semibold cursor-pointer transition-colors duration-100",
        "active:opacity-80",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
