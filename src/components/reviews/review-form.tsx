"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { Input, Textarea, Label } from "@/components/ui/input";
import { SubmitButton, FormAlert } from "@/components/auth/form-bits";
import { submitReviewAction, type ReviewActionState } from "@/lib/actions/reviews";
import { cn } from "@/lib/utils";

const initial: ReviewActionState = {};

export function ReviewForm({
  productId,
  slug,
  loggedIn,
}: {
  productId: string;
  slug: string;
  loggedIn: boolean;
}) {
  const [state, action] = useActionState(submitReviewAction, initial);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  if (!loggedIn) {
    return (
      <p className="text-sm text-muted">
        <Link
          href={`/sign-in?next=/products/${slug}`}
          className="font-medium text-sage-dark hover:underline"
        >
          Sign in
        </Link>{" "}
        to write a review.
      </p>
    );
  }

  if (state.ok) {
    return <FormAlert tone="success">{state.message}</FormAlert>;
  }

  return (
    <form action={action} className="space-y-4">
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />

      <div>
        <Label>Your rating</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i} star${i > 1 ? "s" : ""}`}
              aria-pressed={i <= rating}
              onClick={() => setRating(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              className="group rounded-full p-0.5"
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-all duration-200 group-hover:-translate-y-0.5",
                  i <= (hover || rating)
                    ? "fill-honey text-honey"
                    : "fill-none text-line group-hover:text-honey/60",
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="title">Title (optional)</Label>
        <Input id="title" name="title" placeholder="Lovely and gentle" />
      </div>
      <div>
        <Label htmlFor="body">Your review (optional)</Label>
        <Textarea id="body" name="body" rows={4} />
      </div>

      <SubmitButton className="sm:w-auto sm:px-10">Submit review</SubmitButton>
    </form>
  );
}
