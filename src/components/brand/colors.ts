/**
 * Brand colour tokens as plain values, mirroring the CSS custom properties in
 * src/app/globals.css. For the few places that cannot read CSS variables
 * (web app manifest, HTML emails, OG images) — everywhere else, use the
 * Tailwind token classes instead.
 */
export const brandColors = {
  cream: "#faf6ed",
  creamDark: "#f1ebdd",
  beige: "#e8deca",
  beigeDark: "#d6c7ac",
  sage: "#869873",
  sageLight: "#b5c2a6",
  sageDark: "#57684b",
  forest: "#2f3a28",
  forestDeep: "#222b1c",
  brown: "#7a5f43",
  brownLight: "#9a7e5c",
  honey: "#c0923f",
  ink: "#2a2721",
  muted: "#6f6a5c",
  line: "#e4dac6",
  surface: "#fffdf7",
} as const;
