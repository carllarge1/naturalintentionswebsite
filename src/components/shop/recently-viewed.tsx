"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";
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
      <Container className="py-16">
        <SectionHeading eyebrow="Recently viewed" title="Pick up where you left off" />
        <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {items.map((p) => {
            const url = storageUrl(p.imagePath);
            return (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="lift group overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="relative aspect-square overflow-hidden bg-cream-dark">
                  {url && (
                    <Image
                      src={url}
                      alt={p.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-base leading-snug text-forest">{p.name}</h3>
                  <p className="mt-1 text-sm font-medium text-forest">{formatPrice(p.priceCents)}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
