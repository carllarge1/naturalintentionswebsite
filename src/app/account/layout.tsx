import { connection } from "next/server";
import { Container } from "@/components/ui/container";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { requireUser, getCurrentRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Account pages are per-user and must render at request time.
  await connection();
  const user = await requireUser("/account");
  const role = await getCurrentRole();

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const displayName =
    profile?.full_name || user.email?.split("@")[0] || "there";

  return (
    <section className="border-t border-line bg-cream-dark/40">
      <Container className="py-10 lg:py-14">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sage-dark">
            Your account
          </p>
          <h1 className="mt-1 text-3xl">Hello, {displayName}</h1>
        </header>

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <AccountSidebar isAdmin={role === "admin"} />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </Container>
    </section>
  );
}
