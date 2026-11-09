import { describe, it, expect } from "vitest";
import { formatPrice, cn } from "@/lib/utils";

describe("formatPrice", () => {
  it("formats cents as AUD", () => {
    expect(formatPrice(950)).toBe("$9.50");
    expect(formatPrice(0)).toBe("$0.00");
    expect(formatPrice(123456)).toBe("$1,234.56");
  });
});

describe("cn", () => {
  it("merges and dedupes tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-forest", false && "hidden", "font-bold")).toBe("text-forest font-bold");
  });
});
