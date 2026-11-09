import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review the items in your Natural Intentions Soap cart.",
};

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" eyebrow="Checkout" />
      <Container className="py-12">
        <CartView />
      </Container>
    </>
  );
}
