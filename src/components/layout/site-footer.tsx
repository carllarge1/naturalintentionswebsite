import Link from "next/link";
import { Mail } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { SprigBranch } from "@/components/brand/botanicals";
import { Container } from "@/components/ui/container";
import { NewsletterForm } from "@/components/marketing/newsletter-form";
import { CurrentYear } from "@/components/layout/current-year";
import { publicEnv } from "@/lib/env";

const SHOP_LINKS = [
  { href: "/shop", label: "All Products" },
  { href: "/subscriptions", label: "Monthly Subscription" },
  { href: "/shop?category=gift-sets", label: "Gift Sets" },
];

const COMPANY_LINKS = [
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
  { href: "/scam-awareness", label: "Protect Yourself" },
];

const HELP_LINKS = [
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns & Refunds" },
  { href: "/subscription-terms", label: "Subscription Terms" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-28 overflow-hidden rounded-t-[2.5rem] bg-forest-deep text-cream">
      <SprigBranch className="pointer-events-none absolute -right-10 -top-6 w-56 rotate-[18deg] text-sage/15" />
      <SprigBranch className="pointer-events-none absolute -left-14 bottom-10 w-44 -rotate-[160deg] text-sage/10" />

      <Container className="relative pb-10 pt-16 sm:pt-20">
        {/* Signature line + newsletter */}
        <div className="grid gap-10 border-b border-cream/10 pb-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-light">
              Natural Intentions Soap
            </p>
            <p className="mt-4 max-w-xl font-serif text-3xl leading-[1.15] text-cream sm:text-4xl">
              Created with <em className="text-sage-light">purpose</em>, inspired
              by family, made with care.
            </p>
          </div>
          <div>
            <p className="mb-3 text-sm text-cream/70">
              New soaps, seasonal releases and gentle updates — no spam.
            </p>
            <NewsletterForm tone="dark" />
          </div>
        </div>

        {/* Brand + link columns */}
        <div className="grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <span className="inline-flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 ring-1 ring-cream/15">
                <LogoMark className="h-7 w-7 text-sage-light" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-lg font-semibold text-cream">
                  Natural Intentions
                </span>
                <span className="mt-0.5 text-[0.6rem] font-medium uppercase tracking-[0.3em] text-sage-light">
                  Soap · Est. 2009
                </span>
              </span>
            </span>
            <p className="mt-5 text-sm leading-relaxed text-cream/60">
              Handmade natural soaps and personal-care products, created with
              purpose and made with care in Australia since 2009.
            </p>
            <a
              href={`mailto:${publicEnv.businessEmail}`}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-sage-light hover:text-cream"
            >
              <Mail className="h-4 w-4" />
              {publicEnv.businessEmail}
            </a>
          </div>

          <FooterColumn title="Shop" links={SHOP_LINKS} />
          <FooterColumn title="Company" links={COMPANY_LINKS} />
          <FooterColumn title="Help" links={HELP_LINKS} />
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row">
          <p>
            © <CurrentYear fallback={2026} /> Natural Intentions Soap. All
            rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link href="/privacy" className="transition-colors hover:text-cream">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-cream">
              Terms
            </Link>
            <Link href="/scam-awareness" className="transition-colors hover:text-cream">
              Scam Awareness
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-sage-light">
        {title}
      </h4>
      <ul className="mt-5 space-y-3">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="link-underline pb-0.5 text-sm text-cream/65 transition-colors hover:text-cream"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
