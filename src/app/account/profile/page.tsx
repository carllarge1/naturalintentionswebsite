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
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-xl">Your details</h2>
        <p className="mt-1 text-sm text-muted">
          Keep your contact information up to date.
        </p>
        <div className="mt-6">
          <ProfileForm
            email={user.email ?? ""}
            fullName={profile?.full_name ?? ""}
            phone={profile?.phone ?? ""}
            marketingOptIn={profile?.marketing_opt_in ?? false}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-xl">Password & security</h2>
        <p className="mt-1 text-sm text-muted">
          We&apos;ll email you a secure link to set a new password.
        </p>
        <Link
          href="/forgot-password"
          className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
        >
          Change password
        </Link>
      </div>
    </div>
  );
}
