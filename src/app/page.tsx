import Link from "next/link";
import {
  Leaf,
  Sparkles,
  HeartHandshake,
  Recycle,
  ArrowRight,
  Repeat,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { SectionHeading } from "@/components/marketing/section-heading";
import { ProductCard } from "@/components/shop/product-card";
import { getFeaturedProducts, getCategories } from "@/lib/queries/products";
import { cn } from "@/lib/utils";

const VALUES = [
  {
    icon: Leaf,
    title: "Naturally made",
    body: "Thoughtfully chosen ingredients, without the harsh chemicals found in many mass-produced products.",
  },
  {
    icon: HeartHandshake,
    title: "Made with purpose",
    body: "Every bar is created by hand, with the same care that started this journey back in 2009.",
  },
  {
    icon: Sparkles,
    title: "Gentle & considered",
    body: "Products designed to be a welcome part of your everyday personal-care routine.",
  },
  {
    icon: Recycle,
    title: "A small business",
    body: "Built around family and a genuine passion for creating natural alternatives.",
  },
];

// Shown only until the database has live categories (match supabase/seed.sql).
const FALLBACK_CATEGORIES = [
  { slug: "soaps", name: "Soaps", blurb: "Handmade natural soap bars" },
  {
    slug: "body-skincare",
    name: "Body & Skincare",
    blurb: "Natural personal-care",
  },
  { slug: "gift-sets", name: "Gift Sets", blurb: "Curated selections" },
  {
    slug: "subscriptions",
    name: "Subscriptions",
    blurb: "Monthly deliveries",
  },
];

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    getFeaturedProducts(4),
    getCategories(),
  ]);

  const displayCategories = categories.length
    ? categories.map((c) => ({
        slug: c.slug,
        name: c.name,
        blurb: c.description ?? "",
      }))
    : FALLBACK_CATEGORIES;

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 55% at 15% 10%, rgba(167,183,154,0.35), transparent 60%), radial-gradient(50% 50% at 90% 20%, rgba(231,220,201,0.6), transparent 55%)",
          }}
        />
        <Container className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <Badge variant="sage">Established 2009 · Handmade in Australia</Badge>
            <h1 className="mt-5 text-balance text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
              Natural soaps, made with genuine intention.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted">
              Natural Intentions began with a simple idea: to create personal-care
              products people could feel good about using. Handcrafted in small
              batches, with carefully chosen ingredients and a whole lot of care.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className={cn(buttonVariants({ size: "lg" }))}>
                Shop the range
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                Our story
              </Link>
            </div>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <div className="relative">
              <ImagePlaceholder
                label="Hero product photography"
                className="aspect-[4/5] w-full"
              />
              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:block">
                <p className="font-serif text-2xl text-forest">15+</p>
                <p className="text-xs text-muted">years of handmade care</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------------- Values */}
      <section className="border-y border-line bg-surface/60">
        <Container className="grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex flex-col gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage/15 text-sage-dark">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-serif text-lg">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* ---------------------------------------------------------- Categories */}
      <section>
        <Container className="py-20">
          <SectionHeading
            eyebrow="Explore"
            title="Find your everyday ritual"
            description="Browse by what you're looking for. New products are added regularly as each small batch is made."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="lift group overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <ImagePlaceholder className="aspect-[4/3] w-full rounded-none border-0" />
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="font-serif text-lg text-forest">{cat.name}</h3>
                    <p className="text-sm text-muted">{cat.blurb}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-sage-dark transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------ Featured (DB) */}
      <section className="bg-cream-dark">
        <Container className="py-20">
          <SectionHeading
            eyebrow="Featured"
            title="Best sellers & new arrivals"
            description={
              featured.length
                ? "A few of our hand-picked favourites."
                : "Hand-picked favourites will appear here."
            }
          />
          {featured.length > 0 ? (
            <>
              <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
                {featured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }))}>
                  View all products
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-12 rounded-2xl border border-dashed border-line bg-surface/70 p-10 text-center">
              <p className="text-sm text-muted">
                Featured products will show here automatically once they&apos;re
                added and marked as featured in the dashboard.
              </p>
              <Link
                href="/shop"
                className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}
              >
                Visit the shop
              </Link>
            </div>
          )}
        </Container>
      </section>

      {/* --------------------------------------------------------- Subscription */}
      <section>
        <Container className="py-20">
          <div className="relative overflow-hidden rounded-3xl bg-sage-dark px-6 py-14 text-cream sm:px-12">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.4), transparent 40%)",
              }}
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-cream/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em]">
                  <Repeat className="h-3.5 w-3.5" />
                  Monthly subscription
                </span>
                <h2 className="mt-4 text-balance text-3xl text-cream sm:text-4xl">
                  Your favourites, delivered every month.
                </h2>
                <p className="mt-4 max-w-xl text-pretty leading-relaxed text-cream/85">
                  Choose your products, set your quantities, and receive a fresh
                  natural-care delivery each month. Pause, adjust or cancel any
                  time before your billing date.
                </p>
              </div>
              <div className="lg:justify-self-end">
                <Link
                  href="/subscriptions"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                  )}
                >
                  Explore subscriptions
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------- About preview */}
      <section className="bg-surface/60">
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-2">
          <ImagePlaceholder
            label="A photo of Gina"
            className="aspect-[5/4] w-full"
          />
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="It started with a mother's search for something kinder."
              align="left"
            />
            <p className="mt-5 leading-relaxed text-muted">
              After welcoming her first child, Gina went looking for gentler
              alternatives to mass-produced personal-care products. That search
              grew into a passion — and into Natural Intentions Soap. Every
              product still carries the intention that started it all.
            </p>
            <Link
              href="/about"
              className={cn(buttonVariants({ variant: "outline" }), "mt-7")}
            >
              Read Gina&apos;s story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
