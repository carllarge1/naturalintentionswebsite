import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { ReviewNotice } from "@/components/layout/review-notice";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Returns & Refund Policy",
  description: "Returns, refunds and your rights under the Australian Consumer Law at Natural Intentions Soap.",
};

export default function ReturnsPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Returns & <em>Refund</em> Policy
          </>
        }
        eyebrow="If something's not right"
      />
      <Container className="py-14">
        <ReviewNotice />
        <Prose>
          <p><strong>Last updated:</strong> [date].</p>

          <h2>Your rights under the Australian Consumer Law</h2>
          <p>
            Our products come with consumer guarantees that cannot be excluded.
            If a product has a major problem, you can choose a refund or a
            replacement. If the problem is minor, we may repair, replace or refund
            at our discretion.
          </p>

          <h2>Damaged or incorrect items</h2>
          <p>
            If your order arrives damaged, faulty or incorrect, please email us at{" "}
            <a href={`mailto:${publicEnv.businessEmail}`}>{publicEnv.businessEmail}</a>{" "}
            within [X] days of delivery with your order number and a photo. We&apos;ll
            make it right.
          </p>

          <h2>Change of mind</h2>
          <p>
            For hygiene and safety reasons, we are generally unable to accept
            returns of opened or used personal-care products for change of mind.
            [Confirm your change-of-mind policy — e.g. unopened items in original
            condition within X days.]
          </p>

          <h2>How refunds are issued</h2>
          <p>
            Approved refunds are returned to your original payment method via
            Stripe. Please allow a few business days for the refund to appear.
          </p>

          <h2>Subscriptions</h2>
          <p>
            See our <a href="/subscription-terms">Subscription Terms</a> for how
            cancellations and upcoming billing dates work.
          </p>
        </Prose>
      </Container>
    </>
  );
}
