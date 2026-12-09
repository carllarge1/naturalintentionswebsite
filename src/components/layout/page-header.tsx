import { Container } from "@/components/ui/container";
import { Flourish, SprigBranch } from "@/components/brand/botanicals";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(55% 70% at 18% 0%, rgba(181,194,166,0.3), transparent 62%), radial-gradient(45% 60% at 85% 10%, rgba(232,222,202,0.55), transparent 58%)",
        }}
      />
      <SprigBranch className="pointer-events-none absolute -right-8 -top-10 w-36 rotate-[24deg] text-sage/25 sm:w-48" />
      <Container className="py-16 text-center lg:py-20">
        <Flourish className="mb-5" />
        {eyebrow && (
          <p className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
            {eyebrow}
          </p>
        )}
        <h1 className="mx-auto max-w-3xl text-balance text-[2.6rem] leading-[1.04] sm:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
            {description}
          </p>
        )}
      </Container>
    </section>
  );
}

/** Long-form text wrapper with pleasant reading typography (no plugin needed). */
export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="
        mx-auto max-w-3xl leading-relaxed text-ink/90
        [&_a]:text-sage-dark [&_a]:underline [&_a]:underline-offset-2
        [&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl
        [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:font-serif [&_h3]:text-xl
        [&_p]:mt-4 [&_p]:text-muted
        [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ul]:text-muted
        [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ol]:text-muted
        [&_strong]:text-forest
      "
    >
      {children}
    </div>
  );
}
