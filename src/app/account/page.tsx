import type { Metadata } from "next";
import Link from "next/link";
import { Package, Repeat, MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Account Overview" };

export default async function AccountOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ passwordUpdated?: string }>;
}) {
  const user = await requireUser("/account");
  const { passwordUpdated } = await searchParams;
  const supabase = await createClient();

  const [{ count: orderCount }, { count: subCount }] = await Promise.all([
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("subscriptions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "active"),
  ]);

  const stats = [
    { label: "Orders", value: orderCount ?? 0, href: "/account/orders", icon: Package },
    {
      label: "Active subscriptions",
      value: subCount ?? 0,
      href: "/account/subscriptions",
      icon: Repeat,
    },
  ];

  return (
    <div className="space-y-6">
      {passwordUpdated && (
        <div className="flex items-center gap-2.5 rounded-full border border-sage/40 bg-sage/10 px-5 py-3 text-sm text-sage-dark">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Your password has been updated.
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {stats.map(({ label, value, href, icon: Icon }, i) => (
          <Reveal key={label} delay={i * 90}>
            <Link
              href={href}
              className="lift group block rounded-[1.25rem] border border-line bg-surface p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage/15 text-sage-dark">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-sage-dark transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-cream">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-5 font-serif text-4xl leading-none text-forest">
                {value}
              </p>
              <p className="mt-1.5 text-sm text-muted">{label}</p>
            </Link>
          </Reveal>
        ))}
      </div>

      <Reveal delay={120}>
        <div className="rounded-[1.25rem] border border-line bg-surface p-6 sm:p-7">
          <h2 className="font-serif text-xl text-forest">Recent orders</h2>
          {orderCount ? (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              View your full order history in{" "}
              <Link
                href="/account/orders"
                className="link-underline pb-0.5 font-medium text-sage-dark"
              >
                Orders
              </Link>
              .
            </p>
          ) : (
            <div className="mt-5 rounded-[1.5rem] border border-dashed border-beige-dark bg-cream-dark/40 p-10 text-center">
              <p className="text-sm leading-relaxed text-muted">
                You haven&apos;t placed an order yet.
              </p>
              <Link
                href="/shop"
                className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}
              >
                Start shopping
              </Link>
            </div>
          )}
        </div>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2">
        <Reveal delay={180}>
          <QuickLink
            href="/account/addresses"
            icon={MapPin}
            title="Shipping addresses"
            body="Manage where your orders are delivered."
          />
        </Reveal>
        <Reveal delay={270}>
          <QuickLink
            href="/account/profile"
            icon={Package}
            title="Your details"
            body="Update your name, phone and preferences."
          />
        </Reveal>
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  body,
}: {
  href: string;
  icon: React.ElementType;
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="lift group flex items-start gap-4 rounded-[1.25rem] border border-line bg-surface p-5"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-brown">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-serif text-lg text-forest">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{body}</p>
      </div>
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-sage-dark transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-cream">
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
