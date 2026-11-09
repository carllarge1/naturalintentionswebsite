/** Shared domain types mirroring the public database schema. */

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  position: number;
  is_active: boolean;
};

export type ProductImage = {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string | null;
  position: number;
  is_primary: boolean;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  name: string;
  value: string;
  sku: string | null;
  price_cents: number | null;
  weight_grams: number | null;
  stock_quantity: number;
  is_active: boolean;
  position: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  ingredients: string | null;
  price_cents: number;
  weight_grams: number | null;
  category_id: string | null;
  stock_quantity: number;
  track_inventory: boolean;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

/** A product plus the joins needed to render a listing card. */
export type ProductListItem = Product & {
  product_images: Pick<ProductImage, "storage_path" | "alt_text" | "is_primary" | "position">[];
  product_categories: Pick<Category, "name" | "slug"> | null;
};

/** Full product detail with all relations. */
export type ProductDetail = Product & {
  product_images: ProductImage[];
  product_variants: ProductVariant[];
  product_categories: Pick<Category, "id" | "name" | "slug"> | null;
};

export type SortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "name";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A–Z" },
];

/** Whether a product (or its variant) can be purchased right now. */
export function isInStock(stock: number, trackInventory: boolean): boolean {
  return !trackInventory || stock > 0;
}
