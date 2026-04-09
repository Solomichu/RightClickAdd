import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Badge } from "../Badge";

describe("Badge", () => {
  it("renders children text", () => {
    render(<Badge>externa</Badge>);
    expect(screen.getByText("externa")).toBeInTheDocument();
  });

  it("applies variant classes", () => {
    render(<Badge variant="accent">CLI</Badge>);
    expect(screen.getByText("CLI").className).toContain("accent");
  });
});
