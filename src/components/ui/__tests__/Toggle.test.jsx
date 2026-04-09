import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Toggle } from "../Toggle";

describe("Toggle", () => {
  it("renders as switch role", () => {
    render(<Toggle checked={false} onCheckedChange={() => {}} />);
    expect(screen.getByRole("switch")).toBeInTheDocument();
  });

  it("reflects checked state", () => {
    render(<Toggle checked={true} onCheckedChange={() => {}} />);
    expect(screen.getByRole("switch")).toHaveAttribute("data-state", "checked");
  });

  it("calls onCheckedChange when toggled", () => {
    const handler = vi.fn();
    render(<Toggle checked={false} onCheckedChange={handler} />);
    fireEvent.click(screen.getByRole("switch"));
    expect(handler).toHaveBeenCalledOnce();
  });
});
