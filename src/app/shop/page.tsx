import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ShopToolbar } from "@/components/shop/shop-toolbar";
import { ProductCard } from "@/components/shop/product-card";
import { Pagination } from "@/components/shop/pagination";
import { getProducts, getCategories } from "@/lib/queries/products";
import { SORT_OPTIONS, type SortOption } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse handmade natural soaps and personal-care products from Natural Intentions Soap.",
};

const PER_PAGE = 12;

function parseSort(value?: string): SortOption {
  return SORT_OPTIONS.some((o) => o.value === value)
    ? (value as SortOption)
    : "featured";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const category = sp.category;
  const search = sp.q;
  const sort = parseSort(sp.sort);
  const hasFilters = Boolean(category || search);

  const [{ items, total }, categories] = await Promise.all([
    getProducts({ category, search, sort, page, perPage: PER_PAGE }),
    getCategories(),
  ]);

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <>
      <PageHeader
        eyebrow="The range"
        title="Shop"
        description="Handmade natural soaps and personal-care products, made in small batches."
      />

      <Container className="py-12">
        <Suspense fallback={<div className="h-28" />}>
          <ShopToolbar categories={categories} />
        </Suspense>

        {items.length > 0 ? (
          <>
            <p className="mt-8 text-sm text-muted">
              {total} {total === 1 ? "product" : "products"}
              {category && categories.find((c) => c.slug === category)
                ? ` in ${categories.find((c) => c.slug === category)!.name}`
                : ""}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              params={sp}
            />
          </>
        ) : (
          <EmptyState hasFilters={hasFilters} />
        )}
      </Container>
    </>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-dashed border-line bg-surface/70 p-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/10 text-sage-dark">
        <PackageSearch className="h-6 w-6" />
      </span>
      {hasFilters ? (
        <>
          <h2 className="mt-4 font-serif text-xl">No products match</h2>
          <p className="mt-2 text-sm text-muted">
            Try a different search or category.
          </p>
          <Link href="/shop" className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}>
            Clear filters
          </Link>
        </>
      ) : (
        <>
          <h2 className="mt-4 font-serif text-xl">Our shelves are being stocked</h2>
          <p className="mt-2 text-sm text-muted">
            New handmade products are added regularly. Check back soon, or join
            our newsletter to hear when they land.
          </p>
          <Link href="/about" className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}>
            Read our story
          </Link>
        </>
      )}
    </div>
  );
}
