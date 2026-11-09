import { describe, it, expect } from "vitest";
import { orderConfirmationEmail, orderStatusEmail } from "@/lib/email/templates";

describe("orderConfirmationEmail", () => {
  const email = orderConfirmationEmail({
    orderNumber: "NISR-2026-00001",
    items: [
      { name: "Lavender Bar", variantLabel: "Scent: Lavender", quantity: 2, lineTotalCents: 1900 },
    ],
    subtotalCents: 1900,
    shippingCents: 995,
    totalCents: 2895,
    orderUrl: "https://example.com/account/orders",
  });

  it("includes the order number and formatted total", () => {
    expect(email.subject).toContain("NISR-2026-00001");
    expect(email.html).toContain("NISR-2026-00001");
    expect(email.html).toContain("$28.95");
  });

  it("escapes/renders item lines", () => {
    expect(email.html).toContain("Lavender Bar");
    expect(email.html).toContain("Scent: Lavender");
  });
});

describe("orderStatusEmail", () => {
  it("surfaces the status and tracking", () => {
    const email = orderStatusEmail({
      orderNumber: "NISR-2026-00002",
      statusLabel: "Dispatched",
      trackingNumber: "ABC123",
      carrier: "Australia Post",
      orderUrl: "https://example.com/account/orders",
    });
    expect(email.subject).toContain("Dispatched");
    expect(email.html).toContain("ABC123");
    expect(email.html).toContain("Australia Post");
  });
});
