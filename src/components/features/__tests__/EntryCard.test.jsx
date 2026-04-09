import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { TooltipProvider } from "../../ui/Tooltip";
import { EntryCard } from "../EntryCard";

function renderCard(props) {
  return render(
    <TooltipProvider>
      <EntryCard {...props} />
    </TooltipProvider>
  );
}

function rerenderCard(rerender, props) {
  return rerender(
    <TooltipProvider>
      <EntryCard {...props} />
    </TooltipProvider>
  );
}

const mockEntry = {
  id: "TestApp",
  display_name: "Abrir con TestApp",
  icon: null,
  custom_icon: null,
  command: '"C:\\test\\app.exe" "%V"',
  type: "gui",
  enabled: true,
  category: "app",
  managed: true,
  source: "hkcu",
};

describe("EntryCard", () => {
  it("renders entry name and type", () => {
    renderCard({ entry: mockEntry, onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() });
    expect(screen.getByText("Abrir con TestApp")).toBeInTheDocument();
    expect(screen.getByText("GUI")).toBeInTheDocument();
  });

  it("shows delete button only for managed entries", () => {
    const { rerender } = renderCard({ entry: mockEntry, onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() });
    expect(screen.getByLabelText("Eliminar")).toBeInTheDocument();

    rerenderCard(rerender, { entry: { ...mockEntry, managed: false }, onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() });
    expect(screen.queryByLabelText("Eliminar")).not.toBeInTheDocument();
  });

  it("shows 'externa' badge for non-managed app entries", () => {
    renderCard({ entry: { ...mockEntry, managed: false }, onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() });
    expect(screen.getByText("externa")).toBeInTheDocument();
  });
});
