import type { Metadata } from "next";
import { MapPin } from "lucide-react";

export const metadata: Metadata = { title: "Your Addresses" };

export default function AccountAddressesPage() {
  return (
    <div className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-8">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
        Delivery
      </p>
      <h2 className="mt-2 font-serif text-2xl text-forest">Shipping addresses</h2>
      <div className="mt-5 rounded-[1.5rem] border border-dashed border-beige-dark bg-cream-dark/40 p-10 text-center">
        <span
          aria-hidden="true"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-beige text-brown"
        >
          <MapPin className="h-5 w-5" />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Saved delivery addresses appear here. Address management is added
          alongside checkout in a later phase.
        </p>
      </div>
    </div>
  );
}
