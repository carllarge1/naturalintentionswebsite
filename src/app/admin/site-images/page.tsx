import type { Metadata } from "next";
import { SiteImageSlotCard } from "@/components/admin/site-image-slot-card";
import { getSiteImages } from "@/lib/queries/site-images";
import { SITE_IMAGE_SLOTS } from "@/lib/site-images";
import { storageUrl } from "@/lib/images";

export const metadata: Metadata = { title: "Admin — Site photos" };

export default async function AdminSiteImagesPage() {
  const images = await getSiteImages();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Site photos</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          The photos used across the website — the homepage hero, Gina&apos;s
          portrait and the About-page photography. Upload or replace them here
          and the site updates straight away; empty slots show an elegant
          branded placeholder. (Product photos live on each product in Manage
          Marketplace; category tile photos are on the Categories page.)
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {SITE_IMAGE_SLOTS.map((slot) => (
          <SiteImageSlotCard
            key={slot.key}
            slotKey={slot.key}
            label={slot.label}
            hint={slot.hint}
            currentUrl={storageUrl(images[slot.key]?.storage_path)}
          />
        ))}
      </div>
    </div>
  );
}
