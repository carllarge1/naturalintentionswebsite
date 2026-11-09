import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle, MailX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Newsletter" };

const MESSAGES = {
  confirmed: {
    icon: CheckCircle2,
    title: "You're subscribed 🌿",
    body: "Thank you for confirming. You'll be the first to hear about new soaps and seasonal releases.",
  },
  unsubscribed: {
    icon: MailX,
    title: "You've been unsubscribed",
    body: "You won't receive any more marketing emails from us. You're always welcome back.",
  },
  invalid: {
    icon: XCircle,
    title: "This link is invalid or has expired",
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
  const { icon: Icon, title, body } = MESSAGES[key];

  return (
    <Container className="py-20">
      <div className="mx-auto max-w-md text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage/15 text-sage-dark">
          <Icon className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl">{title}</h1>
        <p className="mt-3 text-muted">{body}</p>
        <Link href="/shop" className={cn(buttonVariants(), "mt-8")}>
          Explore the shop
        </Link>
      </div>
    </Container>
  );
}
