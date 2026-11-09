import type { Metadata } from "next";
import { Mail, ShoppingBag, Repeat, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/forms/contact-form";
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
        title="Contact us"
        description="Have a question about our products, an order or a subscription? Send us a message and we'll get back to you."
      />

      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="font-serif text-2xl">Official contact</h2>
            <p className="mt-3 text-muted">
              The only official email address for Natural Intentions Soap:
            </p>
            <a
              href={`mailto:${publicEnv.businessEmail}`}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-sage/10 px-4 py-2 text-sm font-medium text-sage-dark hover:bg-sage/20"
            >
              <Mail className="h-4 w-4" />
              {publicEnv.businessEmail}
            </a>

            <div className="mt-8 space-y-4">
              {ENQUIRY_TYPES.map(({ icon: Icon, label, body }) => (
                <div key={label} className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-brown">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-forest">{label}</p>
                    <p className="text-sm text-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 rounded-xl border border-line bg-cream-dark p-4 text-sm text-muted">
              Please be aware of scams. We will only ever contact you from our
              official email address. Learn more on our{" "}
              <a href="/scam-awareness" className="text-sage-dark underline">
                Protect Yourself
              </a>{" "}
              page.
            </p>
          </div>

          <ContactForm />
        </div>
      </Container>
    </>
  );
}
