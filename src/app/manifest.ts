import type { MetadataRoute } from "next";
import { brandColors } from "@/components/brand/colors";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Natural Intentions Soap",
    short_name: "Natural Intentions",
    description:
      "Handmade natural soaps and personal-care products, made with care since 2009.",
    start_url: "/",
    display: "standalone",
    background_color: brandColors.cream,
    theme_color: brandColors.forest,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
