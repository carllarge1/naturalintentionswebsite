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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Newsletter</h1>
        {subs.length > 0 && (
          <a href="/api/admin/newsletter/export" className={cn(buttonVariants({ variant: "outline" }))}>
            <Download className="h-4 w-4" /> Export CSV
          </a>
        )}
      </div>

      {subs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-sm text-muted">
            No subscribers yet. Signups from the newsletter form will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subs.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 text-forest">{s.email}</td>
                  <td className="px-4 py-3 text-muted">{s.status}</td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">{formatDate(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
