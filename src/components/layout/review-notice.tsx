import { Info } from "lucide-react";

/**
 * Banner flagging placeholder legal copy that needs the owner's details and
 * professional review before going live. Shown on all legal/policy pages.
 */
export function ReviewNotice() {
  return (
    <div className="mx-auto mb-10 flex max-w-3xl gap-3 rounded-xl border border-beige-dark bg-beige/40 p-4 text-sm text-brown">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <strong>Draft for review.</strong> This is a starting template. Replace
        the items in <code className="rounded bg-cream px-1">[brackets]</code>,
        and have the final wording reviewed by a qualified professional before
        publishing. It is not legal advice.
      </p>
    </div>
  );
}
