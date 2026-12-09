import Link from "next/link";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/brand/logo";
import { SprigBranch } from "@/components/brand/botanicals";

/**
 * Two-column auth layout: a botanical brand panel beside a form card.
 * Used by sign-in, register, forgot-password and reset-password.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <Container className="py-14 lg:py-20">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[var(--shadow-card)] lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-forest-deep p-10 text-cream lg:flex">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(50% 60% at 85% 12%, rgba(181,194,166,0.16), transparent 60%), radial-gradient(45% 55% at 8% 92%, rgba(192,146,63,0.1), transparent 55%)",
            }}
          />
          <SprigBranch className="pointer-events-none absolute -bottom-12 -right-9 w-52 -rotate-[150deg] text-sage/15" />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 ring-1 ring-cream/15">
                <LogoMark className="h-6 w-6 text-sage-light" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-lg font-semibold text-cream">
                  Natural Intentions
                </span>
                <span className="mt-0.5 text-[0.6rem] font-medium uppercase tracking-[0.3em] text-sage-light">
                  Soap · Est. 2009
                </span>
              </span>
            </Link>
          </div>

          <div className="relative">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-light">
              Est. 2009 · Handmade in Australia
            </p>
            <p className="mt-5 max-w-sm font-serif text-[1.7rem] italic leading-[1.3] text-cream">
              Natural products, made with genuine{" "}
              <em className="text-sage-light">intention</em> — by hand, in small
              batches, since 2009.
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/70">
              Create an account to track your orders, manage subscriptions and
              check out faster.
            </p>
          </div>

          <div className="relative flex items-center gap-3 border-t border-cream/10 pt-6 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-sage-light/80">
            <span aria-hidden="true" className="h-px w-8 bg-sage-light/40" />
            Handmade in Australia
          </div>
        </div>

        {/* Form side */}
        <div className="p-8 sm:p-12 lg:py-16">
          <div className="mx-auto max-w-sm">
            <h1 className="text-balance text-[2rem] leading-[1.1] sm:text-[2.2rem]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {subtitle}
              </p>
            )}
            <div className="mt-9">{children}</div>
            {footer && (
              <div className="mt-8 border-t border-line pt-5 text-sm text-muted">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
}
