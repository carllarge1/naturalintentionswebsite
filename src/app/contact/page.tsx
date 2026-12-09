import type { Metadata } from "next";
import { Mail, ShieldCheck, ShoppingBag, Repeat, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/forms/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { Flourish } from "@/components/brand/botanicals";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Natural Intentions Soap. For orders, subscriptions or general enquiries, email naturalintentions82@gmail.com.",
};

const ENQUIRY_TYPES = [
  { icon: ShoppingBag, label: "Order enquiries", body: "Questions about an order or delivery." },
  { icon: Repeat, label: "Subscriptions", body: "Help with your monthly subscription." },
  { icon: MessageCircle, label: "General", body: "Anything else we can help with." },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="We'd love to hear from you"
        title={
          <>
            Contact <em>us</em>
          </>
        }
        description="Have a question about our products, an order or a subscription? Send us a message and we'll get back to you."
      />

      <Container className="py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          {/* ------------------------------------------------- Editorial column */}
          <Reveal>
            <Flourish className="mb-5" />
            <h2 className="text-balance text-[1.9rem] leading-[1.08] sm:text-[2.2rem]">
              Official <em>contact</em>
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              The only official email address for Natural Intentions Soap:
            </p>
            <a
              href={`mailto:${publicEnv.businessEmail}`}
              className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-sage/30 bg-sage/10 px-5 py-2.5 text-sm font-medium text-sage-dark transition-colors duration-300 hover:border-sage/50 hover:bg-sage/20"
            >
              <Mail className="h-4 w-4" />
              {publicEnv.businessEmail}
            </a>

            <div className="mt-10 border-t border-line">
              {ENQUIRY_TYPES.map(({ icon: Icon, label, body }) => (
                <div
                  key={label}
                  className="group flex items-start gap-4 border-b border-line py-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage-dark transition-colors duration-300 group-hover:bg-forest group-hover:text-cream">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-serif text-lg text-forest">{label}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex items-start gap-4 rounded-[1.25rem] border border-beige-dark bg-beige/40 p-5 sm:p-6">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brown/10 text-brown">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <p className="text-sm leading-relaxed text-muted">
                Please be aware of scams. We will only ever contact you from our
                official email address. Learn more on our{" "}
                <a
                  href="/scam-awareness"
                  className="link-underline pb-0.5 font-medium text-sage-dark"
                >
                  Protect Yourself
                </a>{" "}
                page.
              </p>
            </div>
          </Reveal>

          {/* ------------------------------------------------------- Form card */}
          <Reveal delay={120}>
            <ContactForm />
          </Reveal>
        </div>
      </Container>
    </>
  );
}
