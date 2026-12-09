import { Info } from "lucide-react";

/**
 * Banner flagging placeholder legal copy that needs the owner's details and
 * professional review before going live. Shown on all legal/policy pages.
 */
export function ReviewNotice() {
  return (
    <div className="mx-auto mb-10 flex max-w-3xl items-start gap-4 rounded-[1.25rem] border border-beige-dark bg-beige/40 p-5 text-sm text-brown sm:p-6">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brown/10 text-brown">
        <Info className="h-4 w-4" />
      </span>
      <p className="leading-relaxed">
        <strong>Draft for review.</strong> This is a starting template. Replace
        the items in <code className="rounded bg-cream px-1">[brackets]</code>,
        and have the final wording reviewed by a qualified professional before
        publishing. It is not legal advice.
      </p>
    </div>
  );
}
