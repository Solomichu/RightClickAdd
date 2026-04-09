import { forwardRef } from "react";
import { cn } from "../../lib/utils";

export const Input = forwardRef(function Input({ label, className, ...props }, ref) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn(
          "bg-[var(--bg-subtle)] border border-[var(--stroke)] rounded-[4px] px-3 py-[7px] text-sm",
          "text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]",
          "outline-none focus:border-[var(--stroke-focus)]",
          "transition-colors duration-100",
          className
        )}
        {...props}
      />
    </div>
  );
});
