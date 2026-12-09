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
      <PageHeader
        eyebrow="Checkout"
        title={
          <>
            Your <em>cart</em>
          </>
        }
      />
      <Container className="py-14 sm:py-16">
        <CartView />
      </Container>
    </>
  );
}
