import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { ReviewNotice } from "@/components/layout/review-notice";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "How and where Natural Intentions Soap ships, costs and delivery times.",
};

export default function ShippingPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Shipping <em>Policy</em>
          </>
        }
        eyebrow="Getting it to you"
      />
      <Container className="py-14">
        <ReviewNotice />
        <Prose>
          <p><strong>Last updated:</strong> [date].</p>

          <h2>Where we ship</h2>
          <p>
            We ship to addresses within Australia only. We do not ship outside
            Australia at this time, and checkout only accepts Australian
            delivery addresses.
          </p>

          <h2>Shipping costs</h2>
          <p>
            Shipping is calculated at checkout based on your order and delivery
            address. [Set your rates, e.g. a flat rate, free shipping over a
            threshold, or Australia Post calculated rates.]
          </p>

          <h2>Processing &amp; delivery times</h2>
          <ul>
            <li>Because our products are handmade, please allow [X] business days for your order to be prepared.</li>
            <li>Estimated delivery is [X–Y] business days after dispatch, depending on your location.</li>
            <li>These are estimates and not guaranteed; delays can occur with the carrier.</li>
          </ul>

          <h2>Tracking</h2>
          <p>
            When your order is dispatched we&apos;ll email you a notification, and
            a tracking number where one is available. You can also see your
            order&apos;s status any time in your account.
          </p>

          <h2>Questions</h2>
          <p>
            Email <a href={`mailto:${publicEnv.businessEmail}`}>{publicEnv.businessEmail}</a> with your order number (e.g. NISR-2026-00001).
          </p>
        </Prose>
      </Container>
    </>
  );
}
