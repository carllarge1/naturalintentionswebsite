import { describe, it, expect } from "vitest";
import {
  statusLabel,
  statusBadgeClass,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
} from "@/lib/orders";

describe("order status helpers", () => {
  it("has a label for every status in the flow", () => {
    for (const status of ORDER_STATUS_FLOW) {
      expect(statusLabel(status)).toBeTruthy();
      expect(ORDER_STATUS_META[status]).toBeDefined();
    }
  });

  it("labels a known status", () => {
    expect(statusLabel("dispatched")).toBe("Dispatched");
    expect(statusLabel("awaiting_payment")).toBe("Awaiting payment");
  });

  it("returns a non-empty badge class", () => {
    expect(statusBadgeClass("delivered")).toContain("text-sage-dark");
  });
});
