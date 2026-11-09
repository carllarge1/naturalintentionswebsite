import type { Metadata } from "next";
import Link from "next/link";
import { Package, Repeat, MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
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
        <div className="flex items-center gap-2 rounded-xl border border-sage/40 bg-sage/10 px-4 py-3 text-sm text-sage-dark">
          <CheckCircle2 className="h-4 w-4" />
          Your password has been updated.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage/15 text-sage-dark">
                <Icon className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-4 font-serif text-3xl text-forest">{value}</p>
            <p className="text-sm text-muted">{label}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-serif text-xl">Recent orders</h2>
        {orderCount ? (
          <p className="mt-2 text-sm text-muted">
            View your full order history in{" "}
            <Link href="/account/orders" className="text-sage-dark underline">
              Orders
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-cream-dark/40 p-8 text-center">
            <p className="text-sm text-muted">
              You haven&apos;t placed an order yet.
            </p>
            <Link href="/shop" className={cn(buttonVariants({ variant: "secondary" }), "mt-4")}>
              Start shopping
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <QuickLink href="/account/addresses" icon={MapPin} title="Shipping addresses" body="Manage where your orders are delivered." />
        <QuickLink href="/account/profile" icon={Package} title="Your details" body="Update your name, phone and preferences." />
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
      className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-[var(--shadow-card)]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-brown">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="font-medium text-forest">{title}</p>
        <p className="text-sm text-muted">{body}</p>
      </div>
    </Link>
  );
}
