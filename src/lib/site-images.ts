/**
 * Registry of dashboard-editable marketing photo slots. Each slot appears in
 * Admin → Site photos; until a photo is uploaded, the storefront shows the
 * branded placeholder. Add a slot here + render it with <SitePhoto> and it
 * becomes manageable with zero further wiring.
 */

export const SITE_IMAGE_SLOTS = [
  {
    key: "hero",
    label: "Homepage hero",
    hint: "Tall portrait (4:5 works best). Your signature product shot — shown in the arch at the top of the homepage.",
  },
  {
    key: "gina_portrait",
    label: "Photo of Gina",
    hint: "Tall portrait (4:5). Shown on the homepage story preview and the About page.",
  },
  {
    key: "about_process",
    label: "Soap-making process",
    hint: "Portrait or landscape. About page — 'A business built on natural intentions' section.",
  },
  {
    key: "about_gallery_1",
    label: "About gallery · 1",
    hint: "Square. About page gallery — the soap-making process.",
  },
  {
    key: "about_gallery_2",
    label: "About gallery · 2",
    hint: "Square. About page gallery — natural ingredients.",
  },
  {
    key: "about_gallery_3",
    label: "About gallery · 3",
    hint: "Square. About page gallery — finished handmade bars.",
  },
] as const;

export type SiteImageKey = (typeof SITE_IMAGE_SLOTS)[number]["key"];

export type SiteImageRecord = {
  key: string;
  storage_path: string | null;
  alt_text: string | null;
};

export type SiteImageMap = Partial<Record<string, SiteImageRecord>>;

export function isSiteImageKey(key: string): key is SiteImageKey {
  return SITE_IMAGE_SLOTS.some((s) => s.key === key);
}
