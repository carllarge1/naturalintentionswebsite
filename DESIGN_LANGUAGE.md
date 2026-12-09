# Design language — "Botanical Editorial"

Premium artisan skincare. Warm, organic, editorial. Giant serif display type
with true italics, arch-shaped imagery, deep-forest accent sections on cream,
hand-drawn botanical line art, soft reveals. Never corporate, never template-y.

**Exemplars (read these first):** `src/app/globals.css`, `src/app/page.tsx`,
`src/components/layout/site-footer.tsx`, `src/components/shop/product-card.tsx`.

## Tokens (Tailwind classes)

| Token | Use |
| --- | --- |
| `cream` / `cream-dark` | page background / tinted panels, image wells |
| `beige` / `beige-dark` | warm chips, secondary buttons, dashed borders |
| `sage` / `sage-light` / `sage-dark` | botanical accents; `sage-light` = accents **on dark** |
| `forest` | headings, primary buttons, announcement bar |
| `forest-deep` | dark feature sections & footer backgrounds |
| `brown` / `brown-light` | warm accents, error-ish text, founder notes |
| `honey` | tiny highlights only (stars, ✦) |
| `ink` / `muted` / `line` / `surface` | body text / secondary text / borders / cards |

Shadows: `shadow-[var(--shadow-soft)]`, `shadow-[var(--shadow-card)]`,
`shadow-[var(--shadow-float)]` (floating chips/cards only).

## Typography

- Headings are serif automatically (base styles). Wrap ONE word in `<em>` for
  the Fraunces italic accent: `<h2>Find your everyday <em>ritual</em></h2>`.
  Use on display headings only — never on small UI labels.
- Eyebrow pattern: `text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark`
  (on dark: `text-sage-light`).
- Display sizes: page hero `text-[2.6rem] sm:text-6xl leading-[1.04]`; section
  `text-[2rem] sm:text-[2.6rem]`; card titles `font-serif text-lg`–`text-xl`.
- Body: default sans, `text-muted`, `leading-relaxed`. Serif-italic flourish in
  running text: `className="serif-italic"`.

## Signature patterns

- **Arch image**: `rounded-t-[10rem] rounded-b-[1.5rem] aspect-[4/5]` (hero,
  portraits). Offset outline echo behind:
  `absolute -left-5 top-7 h-full w-full rounded-[same] border border-sage/40` (or `border-brown/25`).
- **Inset-image card**: image sits in `m-2 rounded-[0.9rem] overflow-hidden`
  inside a `rounded-[1.25rem] border border-line bg-surface` card; hover zoom
  `transition-transform duration-700 group-hover:scale-[1.05]` on the image.
- **Dark band**: `rounded-[2.5rem] bg-forest-deep text-cream px-7 py-16 sm:px-14`
  + faint radial glows + a `SprigBranch` at low opacity. Text: headings
  `text-cream` with `<em className="text-sage-light">`, body `text-cream/70-80`.
- **Flourish opener**: `<Flourish className="mb-5" />` above eyebrows on major sections.
- **Circle-arrow affordance**: a `h-9 w-9 rounded-full border border-line text-sage-dark`
  circle that turns `group-hover:bg-forest group-hover:text-cream`.
- **Hairline reveal rule**: `border-t border-line pt-6` with an absolute
  `h-px w-10 bg-sage-dark group-hover:w-full transition-all duration-500` accent.

## Component inventory (use these, don't re-invent)

- `Reveal` — `@/components/motion/reveal` · `<Reveal delay={i * 90}>…</Reveal>`
  scroll entrance; stagger siblings by 80–120ms. Wrap section content, not whole pages.
- `Marquee` — `@/components/marketing/marquee` · `items={["…"]}`, `tone="dark"|"light"`.
- `SitePhoto` — `@/components/marketing/site-photo` · dashboard-managed photos.
  `image={siteImages.KEY}` + `label` + shape via `className`. Keys live in
  `@/lib/site-images` (`hero`, `gina_portrait`, `about_process`,
  `about_gallery_1..3`); fetch map with `getSiteImages()` from
  `@/lib/queries/site-images`.
- `SectionHeading` — now takes `title: ReactNode` (pass `<em>` accents),
  `flourish`, `tone="dark"` for dark bands, `align`.
- `PageHeader` — editorial page hero (`title: ReactNode`); `Prose` for legal text.
- `Button`/`buttonVariants` — variants: `primary` (forest), `secondary`,
  `outline`, `ghost`, `link`, **`light`** (for dark sections). Icons inside
  buttons slide on hover automatically.
- Botanicals — `@/components/brand/botanicals`: `SprigBranch`, `WavyStem`,
  `LeafCluster`, `Flourish`. Always low opacity (`text-sage/20`-ish),
  `pointer-events-none absolute`, aria-hidden is built in.
- `ImagePlaceholder`, `ProductCard`, `Stars`, `StatusBadge` — already restyled; reuse.
- Links: `link-underline pb-1` for growing underlines; serif-italic CTAs like
  `className="link-underline pb-1 font-serif text-[1.05rem] italic text-forest"`.

## Rules

1. **Restyle only.** Never change data fetching, server actions, form logic,
   props, routes, auth gates, or wording of legal/policy content. Keep every
   `ReviewNotice`, honesty disclaimer and `[bracketed]` placeholder.
2. Don't edit shared files (globals.css, `components/ui/*`, `components/layout/*`,
   `components/brand/*`, `components/motion/*`, `components/marketing/*`,
   `components/shop/product-card.tsx`, cart/wishlist internals) unless the task
   explicitly assigns them to you.
3. Keep pages responsive to 360px, keep semantic headings, keep focus states,
   alt text and aria labels. Reduced motion is handled globally — never add
   motion that bypasses the `[data-reveal]` / CSS systems.
4. No new dependencies, no new fonts, no raw hex colours — tokens only.
5. Empty states stay honest and get the branded treatment (dashed `beige-dark`
   border, `rounded-[1.5rem]`, placeholder copy unchanged).
6. Restraint: one `<em>` accent per heading, one dark band per page maximum,
   botanicals ≤ 2 per page.
