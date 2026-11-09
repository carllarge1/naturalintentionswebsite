import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Natural Intentions Soap",
    short_name: "Natural Intentions",
    description:
      "Handmade natural soaps and personal-care products, made with care since 2009.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf6ee",
    theme_color: "#5e6f52",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
