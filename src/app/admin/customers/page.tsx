import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/orders";

export const metadata: Metadata = { title: "Admin — Customers" };

type Row = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  created_at: string;
};

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("id, full_name, email, phone, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const safeQ = q?.trim().replace(/[,()*]/g, "");
  if (safeQ) {
    query = query.or(`full_name.ilike.%${safeQ}%,email.ilike.%${safeQ}%`);
  }
  const { data } = await query;
  const customers = (data as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Customers</h1>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search name or email…"
          className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {customers.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">No customers found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-cream-dark/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/customers/${c.id}`} className="font-medium text-sage-dark hover:underline">
                      {c.full_name || "—"}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{c.email ?? "—"}</td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
