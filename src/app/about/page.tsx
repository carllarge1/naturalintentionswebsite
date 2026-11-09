import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Story — Gina & Natural Intentions",
  description:
    "Natural Intentions Soap began in 2009 with a simple intention: to create natural products people could feel good about using. This is Gina's story.",
};

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(55% 55% at 20% 0%, rgba(167,183,154,0.3), transparent 60%)",
          }}
        />
        <Container className="py-16 text-center lg:py-20">
          <Badge variant="sage">Established in 2009</Badge>
          <h1 className="mx-auto mt-5 max-w-3xl text-balance text-4xl leading-[1.08] sm:text-5xl">
            Naturally made, with purpose.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
            Natural Intentions Soap began with a simple intention: to
            create natural products people could feel good about using, while
            building a business that could be run from home and fit around family
            life.
          </p>
        </Container>
      </section>

      {/* Established 2009 band */}
      <section className="border-y border-line bg-sage-dark text-cream">
        <Container className="flex flex-col items-center gap-6 py-12 text-center sm:flex-row sm:justify-center sm:gap-12 sm:text-left">
          <div className="sm:border-r sm:border-cream/25 sm:pr-12">
            <p className="font-serif text-5xl">2009</p>
            <p className="text-sm uppercase tracking-[0.2em] text-cream/80">
              The year it began
            </p>
          </div>
          <p className="max-w-xl text-pretty leading-relaxed text-cream/90">
            What started as a personal search for a gentler alternative grew into
            a passion for making natural soaps and personal-care products by hand.
          </p>
        </Container>
      </section>

      {/* The inspiration */}
      <section>
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-2">
          <ImagePlaceholder
            label="A photo of Gina"
            className="aspect-[5/4] w-full"
          />
          <div>
            <h2 className="text-3xl sm:text-4xl">Where it started</h2>
            <div className="mt-5 space-y-4 leading-relaxed text-muted">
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
          </div>
        </Container>
      </section>

      {/* A business built on natural intentions */}
      <section className="bg-surface/60">
        <Container className="grid items-center gap-12 py-20 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <h2 className="text-3xl sm:text-4xl">
              A business built on natural intentions
            </h2>
            <div className="mt-5 space-y-4 leading-relaxed text-muted">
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
          </div>
          <ImagePlaceholder
            label="The soap-making process"
            className="order-1 aspect-[5/4] w-full lg:order-2"
          />
        </Container>
      </section>

      {/* More than just soap */}
      <section>
        <Container className="py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl sm:text-4xl">More than just soap</h2>
            <div className="mt-5 space-y-4 text-left leading-relaxed text-muted sm:text-center">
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

          <div className="mt-14 grid gap-5 sm:grid-cols-3">
            {[
              "The soap-making process",
              "Natural ingredients",
              "Finished handmade bars",
            ].map((label) => (
              <ImagePlaceholder
                key={label}
                label={label}
                className="aspect-square w-full"
              />
            ))}
          </div>
        </Container>
      </section>

      {/* Our commitment */}
      <section className="bg-cream-dark">
        <Container className="py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-sage-dark">
              Our commitment
            </p>
            <h2 className="text-3xl sm:text-4xl">
              Driven by the same motivation since the beginning.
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
              <p className="font-serif text-xl text-forest">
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
        </Container>
      </section>

      {/* Honest, non-medical note */}
      <section>
        <Container className="pb-16">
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
