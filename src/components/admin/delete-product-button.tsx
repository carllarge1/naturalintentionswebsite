"use client";

import { Trash2 } from "lucide-react";
import { deleteProductAction } from "@/lib/actions/admin-products";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  return (
    <form
      action={deleteProductAction}
      onSubmit={(e) => {
        if (
          !confirm(
            `Delete "${productName}"? This permanently removes the product and its images. This cannot be undone.`,
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={productId} />
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-full border border-brown/30 px-5 py-2.5 text-sm font-medium text-brown transition-colors hover:bg-brown/5"
      >
        <Trash2 className="h-4 w-4" /> Delete product
      </button>
    </form>
  );
}
