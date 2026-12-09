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
      <header>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          People
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
          Customers
        </h1>
      </header>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search name or email…"
          className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm shadow-sm placeholder:text-muted/70 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
      </form>

      {customers.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
          <p className="text-sm text-muted">No customers found.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/50 text-left text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Name</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-cream-dark/30">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="link-underline pb-0.5 font-medium text-forest"
                    >
                      {c.full_name || "—"}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-muted">{c.email ?? "—"}</td>
                  <td className="hidden px-5 py-4 text-muted sm:table-cell">{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
