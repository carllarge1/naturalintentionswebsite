import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { SitePhoto } from "@/components/marketing/site-photo";
import { Reveal } from "@/components/motion/reveal";
import { SprigBranch, WavyStem, Flourish } from "@/components/brand/botanicals";
import { getSiteImages } from "@/lib/queries/site-images";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Story — Gina & Natural Intentions",
  description:
    "Natural Intentions Soap began in 2009 with a simple intention: to create natural products people could feel good about using. This is Gina's story.",
};

const GALLERY = [
  { key: "about_gallery_1", label: "The soap-making process" },
  { key: "about_gallery_2", label: "Natural ingredients" },
  { key: "about_gallery_3", label: "Finished handmade bars" },
] as const;

export default async function AboutPage() {
  const siteImages = await getSiteImages();

  return (
    <>
      {/* ----------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(55% 55% at 20% 0%, rgba(167,183,154,0.3), transparent 60%), radial-gradient(45% 50% at 88% 12%, rgba(232,222,202,0.55), transparent 55%)",
          }}
        />
        <WavyStem className="pointer-events-none absolute -left-12 bottom-4 hidden w-72 text-sage/20 lg:block" />

        <Container className="py-16 text-center lg:py-24">
          <div className="animate-fade-up">
            <Flourish className="mb-5" />
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              Established in 2009
            </p>
            <h1 className="mx-auto mt-5 max-w-3xl text-balance text-[2.6rem] leading-[1.04] sm:text-6xl">
              Naturally made, with <em>purpose</em>.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
              Natural Intentions Soap began with a simple intention: to
              create natural products people could feel good about using, while
              building a business that could be run from home and fit around family
              life.
            </p>
          </div>
        </Container>
      </section>

      {/* ----------------------------------------------------- Established 2009 */}
      <section>
        <Container className="pb-8 pt-2">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-forest-deep px-7 py-16 text-cream sm:px-14">
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(50% 60% at 88% 10%, rgba(181,194,166,0.16), transparent 60%), radial-gradient(45% 55% at 6% 92%, rgba(192,146,63,0.1), transparent 55%)",
                }}
              />
              <SprigBranch className="pointer-events-none absolute -right-8 -bottom-12 w-44 -rotate-[150deg] text-sage/20" />

              <div className="relative flex flex-col items-center gap-8 text-center sm:flex-row sm:justify-center sm:gap-12 sm:text-left">
                <div className="shrink-0 sm:border-r sm:border-cream/15 sm:pr-12">
                  <p className="font-serif text-6xl leading-none text-cream sm:text-7xl">
                    2009
                  </p>
                  <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-light">
                    The year it began
                  </p>
                </div>
                <p className="max-w-xl text-pretty font-serif text-xl leading-[1.45] text-cream/85 sm:text-2xl">
                  What started as a personal search for a{" "}
                  <em className="text-sage-light">gentler</em> alternative grew
                  into a passion for making natural soaps and personal-care
                  products by hand.
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* -------------------------------------------------------- The inspiration */}
      <section className="overflow-hidden">
        <Container className="grid items-center gap-14 py-20 lg:grid-cols-2">
          <Reveal className="relative mx-auto w-full max-w-md lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -left-5 top-7 hidden h-full w-full rounded-b-[1.5rem] rounded-t-[10rem] border border-brown/25 sm:block"
            />
            <SitePhoto
              image={siteImages.gina_portrait}
              label="A photo of Gina"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="relative aspect-[4/5] w-full rounded-b-[1.5rem] rounded-t-[10rem] shadow-[var(--shadow-soft)]"
            />
            <div className="absolute -right-3 bottom-10 rounded-full border border-line bg-surface px-5 py-2.5 shadow-[var(--shadow-card)] sm:-right-6">
              <p className="font-serif text-sm italic text-forest">
                Gina — founder
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              The inspiration
            </p>
            <h2 className="mt-4 text-balance text-[2rem] leading-[1.08] sm:text-[2.6rem]">
              Where it <em>started</em>
            </h2>
            <div className="mt-6 space-y-4 leading-relaxed text-muted">
              <p>
                The inspiration behind the business came from a very personal
                experience. After starting a family and welcoming my first child,
                I found myself facing an unexpected challenge. My baby developed
                severe cradle cap, to the point where he had lost the hair on the
                top of his head.
              </p>
              <p>
                Like many parents, I initially turned to a well-known commercial
                brand, hoping it would help. Unfortunately, rather than improving
                the condition, the product seemed to make it worse. This
                experience opened my eyes to the ingredients used in many
                mass-produced personal-care products and made me question whether
                there was a better, more natural alternative.
              </p>
              <p>
                I had always been interested in cosmetics and beauty products, but
                this experience sparked something much bigger. I began discovering
                that it was possible to make my own soaps and personal-care
                products using carefully selected ingredients, without relying on
                some of the harsh chemicals commonly found in conventional
                products.
              </p>
              <p>
                What began as a personal interest quickly grew into a passion and
                an opportunity. I wanted to create products with a purpose —
                products people could enjoy using, and that offered an alternative
                to the options readily available in supermarkets. That&apos;s how
                Natural Intentions Soap was born.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* -------------------------------- A business built on natural intentions */}
      <section className="border-y border-line bg-surface/60">
        <Container className="grid items-center gap-14 py-20 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              The philosophy
            </p>
            <h2 className="mt-4 text-balance text-[2rem] leading-[1.08] sm:text-[2.6rem]">
              A business built on natural <em>intentions</em>
            </h2>
            <div className="mt-6 space-y-4 leading-relaxed text-muted">
              <p>
                The name <em>Natural Intentions</em> reflects the original purpose
                behind everything I wanted to achieve: making products with
                natural intentions, using ingredients thoughtfully, and creating
                alternatives for people looking for something different.
              </p>
              <p>
                From the beginning, my goal was never simply to sell soap. I
                wanted to help people discover products they could enjoy and feel
                more confident incorporating into their everyday routines.
              </p>
              <p>
                One of the most rewarding parts of this journey has been hearing
                from customers who have enjoyed using my products and shared
                positive experiences about the difference they felt they made to
                their personal-care routines. Knowing that something I created by
                hand could bring happiness, comfort and satisfaction to another
                person has been one of the greatest motivations to continue.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120} className="order-1 lg:order-2">
            <div className="lift group overflow-hidden rounded-[1.25rem] border border-line bg-surface shadow-[var(--shadow-soft)]">
              <SitePhoto
                image={siteImages.about_process}
                label="The soap-making process"
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="m-2 aspect-[5/4] rounded-[0.9rem]"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ------------------------------------------------------------ Pull quote */}
      <section>
        <Container className="py-16 sm:py-20">
          <Reveal>
            <figure className="mx-auto max-w-3xl text-center">
              <Flourish className="mb-6" />
              <blockquote className="serif-italic text-pretty text-[1.7rem] leading-[1.3] text-forest sm:text-[2.2rem]">
                &ldquo;From the beginning, my goal was never simply to sell
                soap.&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
                Gina · Founder
              </figcaption>
            </figure>
          </Reveal>
        </Container>
      </section>

      {/* ---------------------------------------------------- More than just soap */}
      <section>
        <Container className="pb-24 pt-2">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
                The craft
              </p>
              <h2 className="mt-4 text-balance text-[2rem] leading-[1.08] sm:text-[2.6rem]">
                More than just <em>soap</em>
              </h2>
              <div className="mt-6 space-y-4 text-left leading-relaxed text-muted sm:text-center">
                <p>
                  Over the years, Natural Intentions Soap has grown from a
                  personal passion into a business built around care, creativity and
                  a genuine desire to help others. Every product represents the
                  original intention that started it all: to explore natural
                  alternatives and offer people another choice when it comes to
                  their personal care.
                </p>
                <p>
                  I believe personal-care products should be made with thought and
                  purpose. Customers deserve to know what they are purchasing and
                  have the opportunity to explore alternatives to mass-produced
                  products.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-5 sm:grid-cols-3">
            {GALLERY.map((g, i) => (
              <Reveal key={g.key} delay={i * 90}>
                <div className="lift group overflow-hidden rounded-[1.25rem] border border-line bg-surface">
                  <SitePhoto
                    image={siteImages[g.key]}
                    label={g.label}
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="m-2 aspect-square rounded-[0.9rem]"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <div className="flex items-center justify-between px-5 pb-4 pt-1.5">
                    <p className="font-serif text-sm italic text-forest">
                      {g.label}
                    </p>
                    <span aria-hidden="true" className="text-xs text-honey">
                      ✦
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------- Our commitment */}
      <section className="border-y border-line bg-cream-dark">
        <Container className="py-20 sm:py-24">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <Flourish className="mb-5" />
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
                Our commitment
              </p>
              <h2 className="mt-4 text-balance text-[2rem] leading-[1.08] sm:text-[2.6rem]">
                Driven by the same <em>motivation</em> since the beginning.
              </h2>
              <div className="mt-6 space-y-4 text-left leading-relaxed text-muted sm:text-center">
                <p>
                  Natural Intentions Soap continues to be driven by the same
                  motivation that inspired its beginnings in 2009. What started with
                  a mother&apos;s search for a better alternative has developed into
                  a passion for creating products that others can enjoy.
                </p>
                <p className="text-forest">
                  Thank you for supporting Natural Intentions Soap and being
                  part of this journey. Every purchase, every recommendation and
                  every kind word helps support a small business that was built with
                  family, passion and natural intentions at its heart.
                </p>
                <p className="serif-italic text-xl text-forest">
                  Created with purpose, inspired by family, and made with care.
                </p>
              </div>

              <div className="mt-10">
                <Link href="/shop" className={cn(buttonVariants({ size: "lg" }))}>
                  Explore the range
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ----------------------------------------------- Honest, non-medical note */}
      <section>
        <Container className="py-14">
          <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-muted/80">
            Gina&apos;s experience with her son&apos;s cradle cap is the personal
            inspiration behind Natural Intentions Soap. Our products are
            natural personal-care items and are not intended to diagnose, treat or
            cure any skin condition.
          </p>
        </Container>
      </section>
    </>
  );
}
