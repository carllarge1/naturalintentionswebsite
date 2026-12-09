"use client";

import { useActionState } from "react";
import { Input, Textarea, Label } from "@/components/ui/input";
import { SubmitButton, FieldError, FormAlert } from "@/components/auth/form-bits";
import {
  createProductAction,
  updateProductAction,
  type ProductActionState,
} from "@/lib/actions/admin-products";
import type { Category, Product } from "@/lib/types";

const initial: ProductActionState = {};

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const isEdit = Boolean(product);
  const [state, action] = useActionState(
    isEdit ? updateProductAction : createProductAction,
    initial,
  );

  return (
    <form action={action} className="space-y-5">
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      {state.ok && <FormAlert tone="success">Saved.</FormAlert>}
      {product && <input type="hidden" name="id" value={product.id} />}

      <div>
        <Label htmlFor="name">Product name</Label>
        <Input id="name" name="name" defaultValue={product?.name ?? ""} required />
        <FieldError message={state.fieldErrors?.name} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="price">Price (AUD)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product ? (product.price_cents / 100).toFixed(2) : ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="weight_grams">Weight (grams)</Label>
          <Input
            id="weight_grams"
            name="weight_grams"
            type="number"
            min="0"
            defaultValue={product?.weight_grams ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="category_id">Category</Label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={product?.category_id ?? ""}
            className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm shadow-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
          >
            <option value="">— None —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" name="sku" defaultValue={product?.sku ?? ""} />
        </div>
      </div>

      <div>
        <Label htmlFor="short_description">Short description</Label>
        <Input
          id="short_description"
          name="short_description"
          defaultValue={product?.short_description ?? ""}
          placeholder="One line shown on product cards"
        />
      </div>

      <div>
        <Label htmlFor="description">Full description</Label>
        <Textarea id="description" name="description" rows={5} defaultValue={product?.description ?? ""} />
      </div>

      <div>
        <Label htmlFor="ingredients">Ingredients</Label>
        <Textarea id="ingredients" name="ingredients" rows={3} defaultValue={product?.ingredients ?? ""} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="stock_quantity">Stock quantity</Label>
          <Input
            id="stock_quantity"
            name="stock_quantity"
            type="number"
            min="0"
            defaultValue={product?.stock_quantity ?? 0}
          />
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2.5 text-sm text-forest">
            <input
              type="checkbox"
              name="track_inventory"
              defaultChecked={product ? product.track_inventory : true}
              className="h-4 w-4 rounded border-line text-sage-dark focus:ring-sage/40"
            />
            Track inventory (hide when out of stock)
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-6 rounded-xl border border-line bg-cream-dark/30 p-4">
        <label className="flex items-center gap-2.5 text-sm text-forest">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={product?.is_published ?? false}
            className="h-4 w-4 rounded border-line text-sage-dark focus:ring-sage/40"
          />
          Published (visible in the shop)
        </label>
        <label className="flex items-center gap-2.5 text-sm text-forest">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={product?.is_featured ?? false}
            className="h-4 w-4 rounded border-line text-sage-dark focus:ring-sage/40"
          />
          Featured (shown on the homepage)
        </label>
      </div>

      <SubmitButton className="sm:w-auto sm:px-10">
        {isEdit ? "Save changes" : "Create product"}
      </SubmitButton>
    </form>
  );
}
