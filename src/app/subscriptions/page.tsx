import type { Metadata } from "next";
import { Repeat, Package, CalendarClock } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { SubscriptionBuilder } from "@/components/subscriptions/subscription-builder";
import { getProducts } from "@/lib/queries/products";
import { getCurrentUser } from "@/lib/auth";
import { primaryImage } from "@/lib/images";

export const metadata: Metadata = {
  title: "Monthly Subscription",
  description:
    "Receive your favourite handmade natural soaps and personal-care products every month.",
};

const STEPS = [
  { icon: Package, title: "Choose your products", body: "Build a monthly box from our range." },
  { icon: Repeat, title: "Delivered monthly", body: "A fresh delivery every billing cycle." },
  { icon: CalendarClock, title: "Manage any time", body: "Pause, update or cancel from your account." },
];

export default async function SubscriptionsPage() {
  const [{ items }, user] = await Promise.all([
    getProducts({ perPage: 100, sort: "featured" }),
    getCurrentUser(),
  ]);

  const products = items.map((p) => ({
    id: p.id,
    name: p.name,
    priceCents: p.price_cents,
    imagePath: primaryImage(p.product_images)?.storage_path ?? null,
  }));

  return (
    <>
      <PageHeader
        eyebrow="Monthly deliveries"
        title="Subscribe & never run out"
        description="Choose your favourite natural-care products and receive them every month. Cancel any time."
      />

      <Container className="py-12">
        <div className="mb-12 grid gap-6 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage-dark">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-medium text-forest">{title}</p>
                <p className="text-sm text-muted">{body}</p>
              </div>
            </div>
          ))}
        </div>

        <SubscriptionBuilder products={products} loggedIn={Boolean(user)} />
      </Container>
    </>
  );
}
