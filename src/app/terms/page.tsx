import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { ReviewNotice } from "@/components/layout/review-notice";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the Natural Intentions Soap website and purchase our products.",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Terms & <em>Conditions</em>
          </>
        }
        eyebrow="The details"
      />
      <Container className="py-14">
        <ReviewNotice />
        <Prose>
          <p><strong>Last updated:</strong> [date].</p>
          <p>
            These terms apply to your use of the Natural Intentions Soap
            website and your purchase of our products. By placing an order you
            agree to these terms.
          </p>

          <h2>Products</h2>
          <p>
            Our products are handmade in small batches, so slight natural
            variations in colour, texture and scent are normal. We describe each
            product and its ingredients as accurately as we can. Prices are in
            Australian dollars (AUD) and include GST where applicable. [Confirm
            GST registration status.]
          </p>

          <h2>Orders and pricing</h2>
          <p>
            All order totals are calculated and confirmed securely on our server
            at checkout. We reserve the right to correct any pricing errors and to
            decline or cancel an order (with a full refund) where necessary — for
            example, if an item is unexpectedly out of stock.
          </p>

          <h2>Your account</h2>
          <p>
            You are responsible for keeping your account details secure. Please
            use a strong, unique password and let us know if you believe your
            account has been accessed without your permission.
          </p>

          <h2>Your consumer rights</h2>
          <p>
            Our products come with guarantees that cannot be excluded under the
            Australian Consumer Law. You are entitled to a replacement or refund
            for a major failure and to compensation for any other reasonably
            foreseeable loss or damage. See our{" "}
            <a href="/returns">Returns &amp; Refund Policy</a> for details.
          </p>

          <h2>Liability</h2>
          <p>
            Nothing in these terms limits rights you have under the Australian
            Consumer Law. Subject to those rights, our liability is limited to the
            value of the products you purchased. [Have this clause reviewed.]
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms? Email{" "}
            <a href={`mailto:${publicEnv.businessEmail}`}>{publicEnv.businessEmail}</a>.
          </p>
        </Prose>
      </Container>
    </>
  );
}
