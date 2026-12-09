import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle, MailX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { Flourish } from "@/components/brand/botanicals";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Newsletter" };

const MESSAGES = {
  confirmed: {
    icon: CheckCircle2,
    iconClass: "bg-sage/15 text-sage-dark",
    title: (
      <>
        You&apos;re <em>subscribed</em> 🌿
      </>
    ),
    body: "Thank you for confirming. You'll be the first to hear about new soaps and seasonal releases.",
  },
  unsubscribed: {
    icon: MailX,
    iconClass: "bg-beige text-brown",
    title: (
      <>
        You&apos;ve been <em>unsubscribed</em>
      </>
    ),
    body: "You won't receive any more marketing emails from us. You're always welcome back.",
  },
  invalid: {
    icon: XCircle,
    iconClass: "bg-brown/10 text-brown",
    title: (
      <>
        This link is invalid or has <em>expired</em>
      </>
    ),
    body: "Please try subscribing again from the bottom of any page.",
  },
} as const;

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;
  const key = (state && state in MESSAGES ? state : "invalid") as keyof typeof MESSAGES;
  const { icon: Icon, iconClass, title, body } = MESSAGES[key];

  return (
    <Container className="py-20 sm:py-24">
      <div className="animate-fade-up mx-auto max-w-lg">
        <div className="rounded-[1.5rem] border border-line bg-surface px-7 py-12 text-center shadow-[var(--shadow-soft)] sm:px-12">
          <span
            className={cn(
              "mx-auto flex h-16 w-16 items-center justify-center rounded-full",
              iconClass,
            )}
          >
            <Icon className="h-7 w-7" />
          </span>
          <Flourish className="mt-7" />
          <h1 className="mt-4 text-balance text-[2rem] leading-[1.08] sm:text-[2.4rem]">
            {title}
          </h1>
          <p className="mt-4 text-pretty leading-relaxed text-muted">{body}</p>
          <Link href="/shop" className={cn(buttonVariants(), "mt-8")}>
            Explore the shop
          </Link>
        </div>
      </div>
    </Container>
  );
}
