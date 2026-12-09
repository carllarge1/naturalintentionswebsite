import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal } from "@/components/motion/reveal";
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
  { n: "01", title: "Choose your products", body: "Build a monthly box from our range." },
  { n: "02", title: "Delivered monthly", body: "A fresh delivery every billing cycle." },
  { n: "03", title: "Manage any time", body: "Pause, update or cancel from your account." },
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
        title={
          <>
            Subscribe &amp; never run <em>out</em>
          </>
        }
        description="Choose your favourite natural-care products and receive them every month. Cancel any time."
      />

      <Container className="py-14 sm:py-16">
        <div className="mb-14 grid gap-x-8 gap-y-10 sm:grid-cols-3">
          {STEPS.map(({ n, title, body }, i) => (
            <Reveal key={n} delay={i * 90}>
              <div className="group relative border-t border-line pt-6">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 h-px w-10 bg-sage-dark transition-all duration-500 group-hover:w-full"
                />
                <span className="font-serif text-sm italic text-sage-dark">
                  {n}
                </span>
                <h3 className="mt-3 font-serif text-xl text-forest">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <SubscriptionBuilder products={products} loggedIn={Boolean(user)} />
      </Container>
    </>
  );
}
