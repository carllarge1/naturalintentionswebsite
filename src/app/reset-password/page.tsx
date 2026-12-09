import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Set a New Password",
};

export default async function ResetPasswordPage() {
  await connection();
  // The /auth/callback route establishes a recovery session before sending the
  // user here. If there's no session, the link was invalid or expired.
  const user = await getCurrentUser();

  return (
    <AuthShell
      title={
        <>
          Set a new <em>password</em>
        </>
      }
      subtitle={
        user
          ? "Choose a new password for your account."
          : undefined
      }
    >
      {user ? (
        <ResetPasswordForm />
      ) : (
        <p className="rounded-[1rem] border border-dashed border-beige-dark bg-cream-dark/40 p-5 text-sm leading-relaxed text-muted">
          This password reset link is invalid or has expired.{" "}
          <Link
            href="/forgot-password"
            className="link-underline pb-0.5 font-medium text-sage-dark"
          >
            Request a new link
          </Link>
          .
        </p>
      )}
    </AuthShell>
  );
}
