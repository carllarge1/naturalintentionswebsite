import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { ReviewNotice } from "@/components/layout/review-notice";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Subscription Terms",
  description: "How the Natural Intentions Soap monthly subscription works — billing, changes and cancellation.",
};

export default function SubscriptionTermsPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Subscription <em>Terms</em>
          </>
        }
        eyebrow="Monthly deliveries"
      />
      <Container className="py-14">
        <ReviewNotice />
        <Prose>
          <p><strong>Last updated:</strong> [date].</p>

          <h2>How it works</h2>
          <p>
            A subscription is a recurring order. You choose your products and
            quantities and are billed automatically each month, with your
            delivery sent on the same cycle. Billing is handled securely by
            Stripe.
          </p>

          <h2>Billing</h2>
          <ul>
            <li>You are charged on each billing date until you cancel.</li>
            <li>The price shown when you subscribe applies to future billing cycles unless we notify you of a change in advance.</li>
            <li>If a payment fails, we&apos;ll notify you and attempt to collect payment again before pausing the subscription.</li>
          </ul>

          <h2>Changing your subscription</h2>
          <p>
            You can update your products or quantities from your account. Changes
            made before the cutoff date — [X] days before your next billing date —
            apply to your next delivery; changes after the cutoff apply to the
            following cycle.
          </p>

          <h2>Pausing &amp; cancelling</h2>
          <p>
            You can cancel at any time from your account, or by emailing{" "}
            <a href={`mailto:${publicEnv.businessEmail}`}>{publicEnv.businessEmail}</a>.
            Cancellation stops future billing; it does not refund an order that has
            already been billed and prepared. [Confirm whether pausing is offered.]
          </p>

          <h2>Your consumer rights</h2>
          <p>
            Your rights under the Australian Consumer Law apply to subscription
            products just as they do to one-off purchases. See our{" "}
            <a href="/returns">Returns &amp; Refund Policy</a>.
          </p>
        </Prose>
      </Container>
    </>
  );
}
