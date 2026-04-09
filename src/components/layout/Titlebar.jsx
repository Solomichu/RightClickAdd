import { getCurrentWindow } from "@tauri-apps/api/window";
import { IconButton } from "../ui/IconButton";

function getAppWindow() {
  try {
    return getCurrentWindow();
  } catch {
    return null;
  }
}

export function Titlebar({ children }) {
  return (
    <div
      className="h-12 flex items-center justify-between px-4 border-b border-[var(--stroke-subtle)] bg-[var(--bg-app)] select-none"
      data-tauri-drag-region
    >
      <span className="text-xs font-semibold text-[var(--text-secondary)] tracking-wide" data-tauri-drag-region>
        Right Click Add
      </span>

      <div className="flex items-center gap-1">
        {children}

        <div className="w-px h-4 bg-[var(--stroke-subtle)] mx-1" />

        <IconButton
          onClick={() => getAppWindow()?.minimize()}
          aria-label="Minimizar"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <rect y="4.5" width="10" height="1" fill="currentColor" />
          </svg>
        </IconButton>
        <IconButton
          onClick={() => getAppWindow()?.close()}
          aria-label="Cerrar"
          className="hover:!bg-[#c42b1c] hover:!text-white"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
