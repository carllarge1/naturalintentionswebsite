import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { getProducts } from "@/lib/queries/products";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.siteUrl;

  const staticPaths = [
    "",
    "/shop",
    "/subscriptions",
    "/about",
    "/contact",
    "/scam-awareness",
    "/privacy",
    "/terms",
    "/shipping",
    "/returns",
    "/subscription-terms",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));

  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const { items } = await getProducts({ perPage: 1000 });
    productEntries = items.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    /* no products / not configured */
  }

  return [...staticEntries, ...productEntries];
}
