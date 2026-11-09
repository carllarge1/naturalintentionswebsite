import { describe, it, expect } from "vitest";
import { isInStock } from "@/lib/types";

describe("isInStock", () => {
  it("is always in stock when inventory isn't tracked", () => {
    expect(isInStock(0, false)).toBe(true);
    expect(isInStock(-5, false)).toBe(true);
  });

  it("depends on stock when inventory is tracked", () => {
    expect(isInStock(3, true)).toBe(true);
    expect(isInStock(0, true)).toBe(false);
  });
});
