import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Leaf } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { SectionHeading } from "@/components/marketing/section-heading";
import { SitePhoto } from "@/components/marketing/site-photo";
import { Marquee } from "@/components/marketing/marquee";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/shop/product-card";
import { SprigBranch, WavyStem, Flourish } from "@/components/brand/botanicals";
import { getFeaturedProducts, getCategories } from "@/lib/queries/products";
import { getSiteImages } from "@/lib/queries/site-images";
import { storageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

const VALUES = [
  {
    n: "01",
    title: "Naturally made",
    body: "Thoughtfully chosen ingredients, without the harsh chemicals found in many mass-produced products.",
  },
  {
    n: "02",
    title: "Made with purpose",
    body: "Every bar is created by hand, with the same care that started this journey back in 2009.",
  },
  {
    n: "03",
    title: "Gentle & considered",
    body: "Products designed to be a welcome part of your everyday personal-care routine.",
  },
  {
    n: "04",
    title: "A small business",
    body: "Built around family and a genuine passion for creating natural alternatives.",
  },
];

// Shown only until the database has live categories (match supabase/seed.sql).
const FALLBACK_CATEGORIES = [
  { slug: "soaps", name: "Soaps", blurb: "Handmade natural soap bars" },
  { slug: "body-skincare", name: "Body & Skincare", blurb: "Natural personal-care" },
  { slug: "gift-sets", name: "Gift Sets", blurb: "Curated selections" },
  { slug: "subscriptions", name: "Subscriptions", blurb: "Monthly deliveries" },
];

export default async function HomePage() {
  const [featured, categories, siteImages] = await Promise.all([
    getFeaturedProducts(4),
    getCategories(),
    getSiteImages(),
  ]);

  const displayCategories = categories.length
    ? categories.map((c) => ({
        slug: c.slug,
        name: c.name,
        blurb: c.description ?? "",
        imageUrl: storageUrl(c.image_path),
      }))
    : FALLBACK_CATEGORIES.map((c) => ({ ...c, imageUrl: null as string | null }));

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(55% 60% at 12% 8%, rgba(181,194,166,0.38), transparent 60%), radial-gradient(45% 55% at 92% 18%, rgba(232,222,202,0.65), transparent 55%)",
          }}
        />
        <WavyStem className="pointer-events-none absolute -left-10 bottom-10 hidden w-72 text-sage/20 lg:block" />

        <Container className="grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="animate-fade-up">
            <Flourish className="mb-5" />
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              Est. 2009 · Handmade in Australia
            </p>
            <h1 className="mt-5 max-w-xl text-balance text-[3rem] leading-[1.0] sm:text-[4rem] lg:text-[4.6rem]">
              Natural soap, made with <em>intention</em>.
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-muted">
              Every bar begins the same way it did in 2009 — by hand, in small
              batches, with carefully chosen ingredients and a whole lot of
              care.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link href="/shop" className={cn(buttonVariants({ size: "lg" }))}>
                Shop the range
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="link-underline pb-1 font-serif text-[1.05rem] italic text-forest"
              >
                Read our story
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-6">
              {["Small batches", "Natural ingredients", "Family made"].map((t) => (
                <li key={t} className="flex items-center gap-2 text-sm text-muted">
                  <Leaf className="h-3.5 w-3.5 text-sage-dark" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-fade-up relative [animation-delay:150ms]">
            {/* offset arch outline behind */}
            <div
              aria-hidden="true"
              className="absolute -right-4 top-6 hidden h-full w-full rounded-b-[1.5rem] rounded-t-[11rem] border border-sage/40 sm:block"
            />
            <SitePhoto
              image={siteImages.hero}
              label="Hero product photography"
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="relative aspect-[4/5] w-full rounded-b-[1.5rem] rounded-t-[11rem] shadow-[var(--shadow-soft)]"
            />
            <div className="absolute -bottom-6 -left-4 rounded-2xl border border-line bg-surface px-5 py-4 shadow-[var(--shadow-float)] sm:-left-8">
              <p className="font-serif text-3xl leading-none text-forest">15+</p>
              <p className="mt-1 text-xs tracking-wide text-muted">
                years of handmade care
              </p>
            </div>
            <SprigBranch className="pointer-events-none absolute -right-7 -top-9 w-24 rotate-[30deg] text-sage-dark/30" />
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------------- Marquee */}
      <Marquee
        items={[
          "Handmade in Australia",
          "Est. 2009",
          "Small batches",
          "Natural ingredients",
          "Created with purpose",
        ]}
      />

      {/* --------------------------------------------------------------- Values */}
      <section className="bg-surface/70">
        <Container className="py-20">
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ n, title, body }, i) => (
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
        </Container>
      </section>

      {/* ------------------------------------------------------------ Categories */}
      <section>
        <Container className="py-24">
          <Reveal>
            <SectionHeading
              flourish
              eyebrow="Explore"
              title={
                <>
                  Find your everyday <em>ritual</em>
                </>
              }
              description="Browse by what you're looking for. New products are added regularly as each small batch is made."
            />
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayCategories.map((cat, i) => (
              <Reveal key={cat.slug} delay={i * 90}>
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="lift group block overflow-hidden rounded-[1.25rem] border border-line bg-surface"
                >
                  <div className="relative m-2 aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-cream-dark">
                    {cat.imageUrl ? (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    ) : (
                      <ImagePlaceholder className="h-full w-full rounded-none border-0 transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                    )}
                  </div>
                  <div className="flex items-center justify-between px-5 pb-5 pt-2">
                    <div>
                      <h3 className="font-serif text-lg text-forest">
                        {cat.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted">{cat.blurb}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-sage-dark transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-cream">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------- Featured (DB) */}
      <section className="border-y border-line bg-cream-dark/50">
        <Container className="py-24">
          <Reveal>
            <SectionHeading
              flourish
              eyebrow="Featured"
              title={
                <>
                  Best sellers & <em>new arrivals</em>
                </>
              }
              description={
                featured.length
                  ? "A few of our hand-picked favourites."
                  : "Hand-picked favourites will appear here."
              }
            />
          </Reveal>
          {featured.length > 0 ? (
            <>
              <div className="mt-14 grid grid-cols-2 gap-5 lg:grid-cols-4">
                {featured.map((product, i) => (
                  <Reveal key={product.id} delay={i * 90}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
              <Reveal className="mt-12 text-center">
                <Link
                  href="/shop"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  View all products
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Reveal>
            </>
          ) : (
            <Reveal className="mt-14">
              <div className="mx-auto max-w-lg rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
                <p className="text-sm leading-relaxed text-muted">
                  Featured products will show here automatically once
                  they&apos;re added and marked as featured in the dashboard.
                </p>
                <Link
                  href="/shop"
                  className={cn(buttonVariants({ variant: "secondary" }), "mt-6")}
                >
                  Visit the shop
                </Link>
              </div>
            </Reveal>
          )}
        </Container>
      </section>

      {/* ----------------------------------------------------------- Subscription */}
      <section>
        <Container className="py-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-forest-deep px-7 py-16 text-cream sm:px-14 sm:py-20">
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(50% 60% at 85% 15%, rgba(181,194,166,0.16), transparent 60%), radial-gradient(45% 55% at 8% 90%, rgba(192,146,63,0.1), transparent 55%)",
                }}
              />
              <SprigBranch className="pointer-events-none absolute -right-8 -bottom-10 w-48 -rotate-[150deg] text-sage/20" />

              <div className="relative grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-light">
                    Monthly subscription
                  </p>
                  <h2 className="mt-4 max-w-xl text-balance font-serif text-[2.2rem] leading-[1.08] text-cream sm:text-5xl">
                    Your favourites, <em className="text-sage-light">delivered</em>{" "}
                    every month.
                  </h2>
                  <ul className="mt-8 space-y-3.5">
                    {[
                      "Choose your products and quantities",
                      "A fresh delivery each billing cycle",
                      "Pause, update or cancel any time",
                    ].map((t) => (
                      <li key={t} className="flex items-center gap-3 text-cream/80">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-light/20 text-sage-light">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="lg:justify-self-end">
                  <Link
                    href="/subscriptions"
                    className={cn(buttonVariants({ variant: "light", size: "lg" }))}
                  >
                    Build your monthly box
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <p className="mt-4 text-sm text-cream/55">
                    Billed monthly through Stripe. Cancel any time.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* -------------------------------------------------------- About preview */}
      <section className="overflow-hidden">
        <Container className="grid items-center gap-14 pb-28 pt-6 lg:grid-cols-2">
          <Reveal className="relative mx-auto w-full max-w-md lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -left-5 top-7 hidden h-full w-full rounded-b-[1.5rem] rounded-t-[10rem] border border-brown/25 sm:block"
            />
            <SitePhoto
              image={siteImages.gina_portrait}
              label="A photo of Gina"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="relative aspect-[4/5] w-full rounded-b-[1.5rem] rounded-t-[10rem]"
            />
            <div className="absolute -right-3 bottom-10 rounded-full border border-line bg-surface px-5 py-2.5 shadow-[var(--shadow-card)] sm:-right-8">
              <p className="font-serif text-sm italic text-forest">
                Gina — founder
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <Flourish className="mb-5" />
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              Our story
            </p>
            <h2 className="mt-4 text-balance text-[2.1rem] leading-[1.08] sm:text-[2.7rem]">
              It started with a mother&apos;s search for something{" "}
              <em>kinder</em>.
            </h2>
            <p className="mt-6 max-w-lg leading-relaxed text-muted">
              After welcoming her first child, Gina went looking for gentler
              alternatives to mass-produced personal-care products. That search
              grew into a passion — and into Natural Intentions. Every product
              still carries the intention that started it all.
            </p>
            <Link
              href="/about"
              className="group mt-8 inline-flex items-center gap-2 font-serif text-[1.05rem] italic text-forest"
            >
              <span className="link-underline pb-1">Read Gina&apos;s story</span>
              <ArrowRight className="h-4 w-4 text-sage-dark transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
