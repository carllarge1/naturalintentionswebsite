import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your Addresses" };

export default function AccountAddressesPage() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <h2 className="font-serif text-xl">Shipping addresses</h2>
      <div className="mt-4 rounded-xl border border-dashed border-line bg-cream-dark/40 p-10 text-center">
        <p className="text-sm text-muted">
          Saved delivery addresses appear here. Address management is added
          alongside checkout in a later phase.
        </p>
      </div>
    </div>
  );
}
