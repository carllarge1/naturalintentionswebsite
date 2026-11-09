import Link from "next/link";
import { Leaf } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/brand/logo";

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
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <Container className="py-14 lg:py-20">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)] lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between bg-sage-dark p-10 text-cream lg:flex">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle at 15% 15%, rgba(255,255,255,0.5), transparent 40%), radial-gradient(circle at 85% 80%, rgba(255,255,255,0.25), transparent 45%)",
            }}
          />
          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-2">
              <LogoMark className="text-cream" />
              <span className="font-serif text-lg font-semibold">
                Natural Intentions
              </span>
            </Link>
          </div>
          <div className="relative">
            <Leaf className="mb-5 h-8 w-8 text-cream/80" />
            <p className="font-serif text-2xl leading-snug">
              Natural products, made with genuine intention — by hand, in small
              batches, since 2009.
            </p>
            <p className="mt-4 text-sm text-cream/75">
              Create an account to track your orders, manage subscriptions and
              check out faster.
            </p>
          </div>
          <div className="relative text-xs text-cream/60">
            Handmade in Australia
          </div>
        </div>

        {/* Form side */}
        <div className="p-8 sm:p-12">
          <div className="mx-auto max-w-sm">
            <h1 className="text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
          </div>
        </div>
      </div>
    </Container>
  );
}
