import type { Metadata } from "next";
import { Trash2, Check, Undo2 } from "lucide-react";
import { Stars } from "@/components/reviews/stars";
import { createClient } from "@/lib/supabase/server";
import {
  setReviewApprovalAction,
  deleteReviewAction,
} from "@/lib/actions/admin-reviews";
import { formatDate } from "@/lib/orders";

export const metadata: Metadata = { title: "Admin — Reviews" };

type Row = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  is_approved: boolean;
  created_at: string;
  order_id: string | null;
  products: { name: string } | null;
  profiles: { full_name: string | null; email: string | null } | null;
};

export default async function AdminReviewsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_reviews")
    .select("id, rating, title, body, is_approved, created_at, order_id, products(name), profiles(full_name, email)")
    .order("is_approved", { ascending: true })
    .order("created_at", { ascending: false });
  const reviews = (data as unknown as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Reviews</h1>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-sm text-muted">No reviews yet.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Stars value={r.rating} />
                  <span className="text-sm font-medium text-forest">{r.products?.name ?? "Product"}</span>
                  {!r.is_approved && (
                    <span className="rounded-full bg-beige px-2 py-0.5 text-xs font-medium text-brown">Pending</span>
                  )}
                  {r.order_id && (
                    <span className="rounded-full bg-sage/15 px-2 py-0.5 text-xs font-medium text-sage-dark">Verified</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <form action={setReviewApprovalAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="approve" value={String(!r.is_approved)} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-forest hover:bg-sage/10"
                    >
                      {r.is_approved ? <Undo2 className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                      {r.is_approved ? "Unapprove" : "Approve"}
                    </button>
                  </form>
                  <form action={deleteReviewAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" aria-label="Delete review" className="rounded-full p-2 text-muted hover:bg-brown/5 hover:text-brown">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
              {r.title && <p className="mt-2 font-medium text-forest">{r.title}</p>}
              {r.body && <p className="mt-1 text-sm leading-relaxed text-muted">{r.body}</p>}
              <p className="mt-2 text-xs text-muted">
                {r.profiles?.full_name || r.profiles?.email || "Customer"} · {formatDate(r.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
