import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Button } from "../Button";

describe("Button", () => {
  it("renders with children text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const handler = vi.fn();
    render(<Button onClick={handler}>Click</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(handler).toHaveBeenCalledOnce();
  });

  it("applies variant classes", () => {
    const { rerender } = render(<Button variant="primary">Btn</Button>);
    expect(screen.getByRole("button").className).toContain("accent");

    rerender(<Button variant="danger">Btn</Button>);
    expect(screen.getByRole("button").className).toContain("danger");
  });

  it("is disabled when disabled prop is true", () => {
    render(<Button disabled>Btn</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
