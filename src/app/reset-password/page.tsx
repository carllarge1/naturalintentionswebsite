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
      title="Set a new password"
      subtitle={
        user
          ? "Choose a new password for your account."
          : undefined
      }
    >
      {user ? (
        <ResetPasswordForm />
      ) : (
        <p className="text-sm text-muted">
          This password reset link is invalid or has expired.{" "}
          <Link
            href="/forgot-password"
            className="font-medium text-sage-dark hover:underline"
          >
            Request a new link
          </Link>
          .
        </p>
      )}
    </AuthShell>
  );
}
