import { cn } from "../../lib/utils";

export function IconButton({ children, className, ...props }) {
  return (
    <button
      className={cn(
        "w-8 h-8 flex items-center justify-center rounded-[4px]",
        "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]",
        "hover:bg-[var(--bg-subtle)] transition-colors duration-100",
        "cursor-pointer active:opacity-70",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
