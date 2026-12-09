import type { Metadata } from "next";
import { ShieldCheck, AlertTriangle, CheckCircle2, Flag } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal } from "@/components/motion/reveal";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Protect Yourself — Scam Awareness",
  description:
    "How to recognise scams and fake accounts impersonating Natural Intentions Soap, and how to verify genuine communications.",
};

const WARNING_SIGNS = [
  "Messages or accounts using our name but a different email address or spelling.",
  "Requests to pay via gift cards, bank transfer, cryptocurrency or unusual methods.",
  "“Giveaways” or competitions asking for payment, card details or a fee to claim a prize.",
  "Links to websites that are not this official site, especially shortened or misspelt URLs.",
  "Pressure to act urgently, or messages with poor spelling and grammar.",
  "Requests for your password, full card number, or one-time security codes.",
];

const VERIFY_STEPS = [
  `Our only official contact email is ${publicEnv.businessEmail}.`,
  "Payments are only ever taken securely through our checkout (processed by Stripe). We never take card details by email or message.",
  "We will never ask for your account password or a security code.",
  "When in doubt, don't click. Come directly to this website and contact us using the official email above.",
];

export default function ScamAwarenessPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your safety matters"
        title={
          <>
            Protect <em>Yourself</em> — Scam Awareness
          </>
        }
        description="Unfortunately, scammers sometimes impersonate small businesses. Here's how to stay safe and make sure you're dealing with the real Natural Intentions Soap."
      />

      <Container className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-8">
          <Reveal>
            <Callout
              icon={ShieldCheck}
              tone="sage"
              title="How to identify genuine communications"
            >
              <ul className="mt-5 space-y-3">
                {VERIFY_STEPS.map((s) => (
                  <li key={s} className="flex gap-3 leading-relaxed text-muted">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-sage-dark" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Callout>
          </Reveal>

          <Reveal delay={90}>
            <Callout
              icon={AlertTriangle}
              tone="brown"
              title="Warning signs of a scam"
            >
              <ul className="mt-5 space-y-3">
                {WARNING_SIGNS.map((s) => (
                  <li key={s} className="flex gap-3 leading-relaxed text-muted">
                    <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-brown" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Callout>
          </Reveal>

          <Reveal delay={90}>
            <Callout icon={Flag} tone="sage" title="How to report suspicious activity">
              <p className="mt-4 leading-relaxed text-muted">
                If you receive a suspicious message claiming to be from Natural
                Intentions Soap, please don&apos;t respond to it or click any
                links. Forward the details to us at{" "}
                <a
                  href={`mailto:${publicEnv.businessEmail}`}
                  className="link-underline pb-0.5 font-medium text-sage-dark"
                >
                  {publicEnv.businessEmail}
                </a>{" "}
                so we can be aware of it.
              </p>
              <p className="mt-3 leading-relaxed text-muted">
                You can also report scams to{" "}
                <a
                  href="https://www.scamwatch.gov.au"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline pb-0.5 font-medium text-sage-dark"
                >
                  Scamwatch (scamwatch.gov.au)
                </a>
                , the Australian Government&apos;s scam reporting service.
              </p>
            </Callout>
          </Reveal>

          <Reveal delay={90}>
            <div className="rounded-[1.5rem] border border-beige-dark bg-beige/40 p-6 text-sm leading-relaxed text-muted sm:p-7">
              <p>
                <strong className="text-forest">A note on social media:</strong> we
                will list our official social media accounts here only once they are
                confirmed. Until then, please treat any social account using our
                name with caution and verify through the official email above.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </>
  );
}

function Callout({
  icon: Icon,
  title,
  tone,
  children,
}: {
  icon: React.ElementType;
  title: string;
  tone: "sage" | "brown";
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-line bg-surface p-7 shadow-[var(--shadow-soft)] sm:p-9">
      <div className="flex items-center gap-4">
        <span
          className={
            tone === "sage"
              ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage-dark"
              : "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brown/10 text-brown"
          }
        >
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="font-serif text-xl text-forest sm:text-2xl">{title}</h2>
      </div>
      {children}
    </div>
  );
}
