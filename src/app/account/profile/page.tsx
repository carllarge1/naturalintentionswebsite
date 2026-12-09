import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ProfileForm } from "@/components/account/profile-form";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Your Details" };

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, marketing_opt_in")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Profile
        </p>
        <h2 className="mt-2 font-serif text-2xl text-forest">Your details</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Keep your contact information up to date.
        </p>
        <div className="mt-7 border-t border-line pt-7">
          <ProfileForm
            email={user.email ?? ""}
            fullName={profile?.full_name ?? ""}
            phone={profile?.phone ?? ""}
            marketingOptIn={profile?.marketing_opt_in ?? false}
          />
        </div>
      </div>

      <div className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-xl text-forest">Password &amp; security</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          We&apos;ll email you a secure link to set a new password.
        </p>
        <Link
          href="/forgot-password"
          className={cn(buttonVariants({ variant: "outline" }), "mt-5")}
        >
          Change password
        </Link>
      </div>
    </div>
  );
}
