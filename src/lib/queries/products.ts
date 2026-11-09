import "server-only";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import type {
  Category,
  ProductDetail,
  ProductListItem,
  SortOption,
} from "@/lib/types";

function configured() {
  return Boolean(publicEnv.supabaseUrl && publicEnv.supabaseAnonKey);
}

const LIST_SELECT =
  "*, product_images(storage_path, alt_text, is_primary, position), product_categories(name, slug)";

export type ProductQuery = {
  category?: string;
  search?: string;
  sort?: SortOption;
  page?: number;
  perPage?: number;
};

export async function getProducts(
  q: ProductQuery = {},
): Promise<{ items: ProductListItem[]; total: number; page: number; perPage: number }> {
  const perPage = q.perPage ?? 12;
  const page = Math.max(1, q.page ?? 1);
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  if (!configured()) return { items: [], total: 0, page, perPage };

  try {
    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select(LIST_SELECT, { count: "exact" })
      .eq("is_published", true);

    if (q.category) {
      // Resolve category slug -> id (RLS allows reading active categories).
      const { data: cat } = await supabase
        .from("product_categories")
        .select("id")
        .eq("slug", q.category)
        .maybeSingle();
      if (cat?.id) query = query.eq("category_id", cat.id);
      else return { items: [], total: 0, page, perPage };
    }

    if (q.search && q.search.trim()) {
      query = query.textSearch("search_tsv", q.search.trim(), {
        type: "websearch",
        config: "english",
      });
    }

    switch (q.sort) {
      case "price-asc":
        query = query.order("price_cents", { ascending: true });
        break;
      case "price-desc":
        query = query.order("price_cents", { ascending: false });
        break;
      case "name":
        query = query.order("name", { ascending: true });
        break;
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "featured":
      default:
        query = query
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false });
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw error;

    return {
      items: (data as ProductListItem[]) ?? [],
      total: count ?? 0,
      page,
      perPage,
    };
  } catch {
    return { items: [], total: 0, page, perPage };
  }
}

export async function getFeaturedProducts(limit = 4): Promise<ProductListItem[]> {
  if (!configured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(LIST_SELECT)
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data as ProductListItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  if (!configured()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        "*, product_images(*), product_variants(*), product_categories(id, name, slug)",
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) throw error;
    return (data as ProductDetail) ?? null;
  } catch {
    return null;
  }
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string | null,
  limit = 4,
): Promise<ProductListItem[]> {
  if (!configured() || !categoryId) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(LIST_SELECT)
      .eq("is_published", true)
      .eq("category_id", categoryId)
      .neq("id", productId)
      .limit(limit);
    if (error) throw error;
    return (data as ProductListItem[]) ?? [];
  } catch {
    return [];
  }
}

export type ReviewRow = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  created_at: string;
  order_id: string | null;
};

export async function getProductReviews(
  productId: string,
): Promise<{ reviews: ReviewRow[]; average: number; count: number }> {
  if (!configured()) return { reviews: [], average: 0, count: 0 };
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("product_reviews")
      .select("id, rating, title, body, created_at, order_id")
      .eq("product_id", productId)
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(50);
    const reviews = (data as ReviewRow[]) ?? [];
    const count = reviews.length;
    const average = count ? reviews.reduce((n, r) => n + r.rating, 0) / count : 0;
    return { reviews, average, count };
  } catch {
    return { reviews: [], average: 0, count: 0 };
  }
}

export async function getCategories(): Promise<Category[]> {
  if (!configured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("product_categories")
      .select("*")
      .eq("is_active", true)
      .order("position", { ascending: true });
    if (error) throw error;
    return (data as Category[]) ?? [];
  } catch {
    return [];
  }
}
