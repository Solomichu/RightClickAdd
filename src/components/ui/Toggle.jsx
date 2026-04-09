import * as Switch from "@radix-ui/react-switch";
import { cn } from "../../lib/utils";

export function Toggle({ checked, onCheckedChange, disabled = false, className }) {
  return (
    <Switch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className={cn(
        "w-10 h-5 rounded-full relative transition-colors duration-150 cursor-pointer flex-shrink-0",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        checked
          ? "bg-[var(--toggle-on)]"
          : "bg-[var(--toggle-off-bg)] border-2 border-[var(--toggle-off-border)]",
        className
      )}
    >
      <Switch.Thumb
        className={cn(
          "block rounded-full transition-transform duration-150",
          checked
            ? "w-3.5 h-3.5 bg-[var(--toggle-thumb-on)] translate-x-[21px]"
            : "w-3 h-3 bg-[var(--toggle-thumb)] translate-x-[3px]",
          checked ? "mt-[3px]" : "mt-[1px]"
        )}
      />
    </Switch.Root>
  );
}
