import { Container } from "@/components/ui/container";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 60% at 25% 0%, rgba(167,183,154,0.28), transparent 60%)",
        }}
      />
      <Container className="py-14 text-center lg:py-16">
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-sage-dark">
            {eyebrow}
          </p>
        )}
        <h1 className="mx-auto max-w-3xl text-balance text-4xl sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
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
        [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl
        [&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:font-serif [&_h3]:text-xl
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
