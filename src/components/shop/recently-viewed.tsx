"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { storageUrl } from "@/lib/images";
import { formatPrice } from "@/lib/utils";

export type RecentProduct = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  imagePath: string | null;
};

const KEY = "ni-recent-v1";
const MAX = 8;

/**
 * Records the current product in localStorage and shows previously-viewed ones
 * (excluding the current product). Renders nothing if there's no history.
 */
export function RecentlyViewed({ current }: { current: RecentProduct }) {
  const [items, setItems] = useState<RecentProduct[]>([]);

  useEffect(() => {
    let history: RecentProduct[] = [];
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) history = JSON.parse(raw) as RecentProduct[];
    } catch {
      /* ignore */
    }

    // Show everything except the current product.
    setItems(history.filter((p) => p.id !== current.id).slice(0, MAX));

    // Record the current product at the front.
    const next = [current, ...history.filter((p) => p.id !== current.id)].slice(0, MAX);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [current]);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-line">
      <Container className="py-20">
        <Reveal>
          <SectionHeading
            flourish
            eyebrow="Recently viewed"
            title={
              <>
                Pick up where you <em>left off</em>
              </>
            }
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {items.map((p, i) => {
            const url = storageUrl(p.imagePath);
            return (
              <Reveal key={p.id} delay={i * 90}>
                <Link
                  href={`/products/${p.slug}`}
                  className="lift group block overflow-hidden rounded-[1.25rem] border border-line bg-surface"
                >
                  <div className="relative m-2 aspect-square overflow-hidden rounded-[0.9rem] bg-cream-dark">
                    {url && (
                      <Image
                        src={url}
                        alt={p.name}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    )}
                  </div>
                  <div className="px-4 pb-4 pt-1.5">
                    <h3 className="font-serif text-base leading-snug text-forest transition-colors group-hover:text-sage-dark">
                      {p.name}
                    </h3>
                    <p className="mt-1.5 border-t border-line/70 pt-2 font-serif text-[1.05rem] text-forest">
                      {formatPrice(p.priceCents)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
