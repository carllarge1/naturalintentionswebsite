import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { ReviewNotice } from "@/components/layout/review-notice";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Natural Intentions Soap collects, uses and protects your personal information.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Privacy <em>Policy</em>
          </>
        }
        eyebrow="Your data"
      />
      <Container className="py-14">
        <ReviewNotice />
        <Prose>
          <p>
            <strong>Last updated:</strong> [date]. This Privacy Policy explains
            how Natural Intentions Soap (“we”, “us”, “our”) handles your
            personal information in accordance with the Australian Privacy Act
            1988 (Cth) and the Australian Privacy Principles.
          </p>

          <h2>Information we collect</h2>
          <ul>
            <li>Contact details you provide: name, email address, phone number and shipping address.</li>
            <li>Account information: your email and an encrypted password (we never see or store your password in plain text).</li>
            <li>Order and subscription details, including what you purchased and your order history.</li>
            <li>Communications you send us (for example, contact-form enquiries).</li>
            <li>Limited technical data such as your general location and device/browser information, used to operate and secure the site.</li>
          </ul>
          <p>
            We do <strong>not</strong> store your full payment card details. All
            card payments are processed securely by our payment provider, Stripe.
          </p>

          <h2>How we use your information</h2>
          <ul>
            <li>To process and deliver your orders and subscriptions.</li>
            <li>To create and manage your account and provide order tracking.</li>
            <li>To send transactional emails (order confirmations, shipping updates, account notices).</li>
            <li>To respond to your enquiries.</li>
            <li>To send marketing emails <em>only</em> where you have opted in; you can unsubscribe at any time.</li>
            <li>To protect the security and integrity of our website.</li>
          </ul>

          <h2>Third-party service providers</h2>
          <p>We share information only as needed with trusted providers who help us run the business:</p>
          <ul>
            <li><strong>Supabase</strong> — secure database, authentication and file storage.</li>
            <li><strong>Stripe</strong> — payment processing and subscription billing.</li>
            <li><strong>Resend</strong> — delivery of transactional and (opted-in) marketing emails.</li>
            <li><strong>Railway</strong> — application hosting.</li>
          </ul>
          <p>These providers may store data outside Australia. We take reasonable steps to ensure your information is handled securely.</p>

          <h2>Cookies</h2>
          <p>
            We use essential cookies to keep you signed in and to keep your
            shopping cart working. We do not use cookies to build advertising
            profiles. [Update this section if analytics or marketing cookies are
            added.]
          </p>

          <h2>Your rights</h2>
          <p>
            You may request access to, or correction of, the personal information
            we hold about you, and you can ask us to delete your account. To make
            a request, email us at{" "}
            <a href={`mailto:${publicEnv.businessEmail}`}>{publicEnv.businessEmail}</a>.
            If you have a privacy concern, you may also contact the Office of the
            Australian Information Commissioner (oaic.gov.au).
          </p>

          <h2>Contact</h2>
          <p>
            Natural Intentions Soap · [business location] · Australia ·{" "}
            <a href={`mailto:${publicEnv.businessEmail}`}>{publicEnv.businessEmail}</a>
          </p>
        </Prose>
      </Container>
    </>
  );
}
