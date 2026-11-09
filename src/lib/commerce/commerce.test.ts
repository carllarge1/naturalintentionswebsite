import { describe, it, expect } from "vitest";
import { shippingForSubtotal, computeDiscountCents, SHIPPING } from "@/lib/commerce/config";

describe("shippingForSubtotal", () => {
  it("charges the flat rate below the free-shipping threshold", () => {
    expect(shippingForSubtotal(1000)).toBe(SHIPPING.flatRateCents);
  });

  it("is free at or above the threshold", () => {
    expect(shippingForSubtotal(SHIPPING.freeThresholdCents!)).toBe(0);
    expect(shippingForSubtotal(SHIPPING.freeThresholdCents! + 500)).toBe(0);
  });
});

describe("computeDiscountCents", () => {
  it("computes a percentage discount", () => {
    expect(computeDiscountCents("percentage", 10, 10000)).toBe(1000);
    expect(computeDiscountCents("percentage", 25, 4000)).toBe(1000);
  });

  it("rounds percentage discounts to the nearest cent", () => {
    expect(computeDiscountCents("percentage", 15, 999)).toBe(150); // 149.85 -> 150
  });

  it("applies a fixed amount", () => {
    expect(computeDiscountCents("fixed_amount", 500, 10000)).toBe(500);
  });

  it("never exceeds the subtotal", () => {
    expect(computeDiscountCents("fixed_amount", 99999, 2000)).toBe(2000);
    expect(computeDiscountCents("percentage", 100, 2000)).toBe(2000);
  });

  it("never goes negative", () => {
    expect(computeDiscountCents("fixed_amount", 0, 2000)).toBe(0);
  });
});
