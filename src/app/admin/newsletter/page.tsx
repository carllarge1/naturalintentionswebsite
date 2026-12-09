import type { Metadata } from "next";
import { Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Newsletter" };

type Row = { id: string; email: string; status: string; created_at: string };

export default async function AdminNewsletterPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, status, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  const subs = (data as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <header>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
            Marketing
          </p>
          <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
            Newsletter
          </h1>
        </header>
        {subs.length > 0 && (
          <a href="/api/admin/newsletter/export" className={cn(buttonVariants({ variant: "outline" }))}>
            <Download className="h-4 w-4" /> Export CSV
          </a>
        )}
      </div>

      {subs.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
          <p className="text-sm text-muted">
            No subscribers yet. Signups from the newsletter form will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/50 text-left text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subs.map((s) => (
                <tr key={s.id} className="transition-colors hover:bg-cream-dark/30">
                  <td className="px-5 py-4 text-forest">{s.email}</td>
                  <td className="px-5 py-4 text-muted">{s.status}</td>
                  <td className="hidden px-5 py-4 text-muted sm:table-cell">{formatDate(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
