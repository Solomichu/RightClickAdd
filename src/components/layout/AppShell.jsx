export function AppShell({ titlebarChildren, children }) {
  return (
    <div className="h-full flex flex-col bg-[var(--bg-app)] rounded-lg overflow-hidden border border-[var(--stroke)]">
      {titlebarChildren}
      {children}
    </div>
  );
}
