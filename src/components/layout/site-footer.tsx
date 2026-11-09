import Link from "next/link";
import { Mail } from "lucide-react";
import { Logo } from "@/components/brand/logo";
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
    <footer className="mt-24 border-t border-line bg-cream-dark">
      <Container className="py-14">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Handmade natural soaps and personal-care products, created with
              purpose and made with care in Australia since 2009.
            </p>
            <a
              href={`mailto:${publicEnv.businessEmail}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-sage-dark hover:underline"
            >
              <Mail className="h-4 w-4" />
              {publicEnv.businessEmail}
            </a>
          </div>

          <FooterColumn title="Shop" links={SHOP_LINKS} />
          <FooterColumn title="Company" links={COMPANY_LINKS} />
          <FooterColumn title="Help" links={HELP_LINKS} />
        </div>

        <div className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="grid gap-5 md:grid-cols-[1fr_1.1fr] md:items-center">
            <div>
              <h3 className="font-serif text-xl">Join the Natural Intentions list</h3>
              <p className="mt-1 text-sm text-muted">
                New soaps, seasonal releases and gentle updates — no spam.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row">
          <p>
            © <CurrentYear fallback={2026} /> Natural Intentions Soap. All
            rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/privacy" className="hover:text-sage-dark">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-sage-dark">
              Terms
            </Link>
            <Link href="/scam-awareness" className="hover:text-sage-dark">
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
      <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-brown">
        {title}
      </h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="text-sm text-muted transition-colors hover:text-sage-dark"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
