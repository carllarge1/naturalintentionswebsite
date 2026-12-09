import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forms";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Request a password reset link for your Natural Intentions Soap account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title={
        <>
          Reset your <em>password</em>
        </>
      }
      subtitle="Enter your email and we'll send you a link to set a new password."
      footer={
        <>
          Remembered it?{" "}
          <Link
            href="/sign-in"
            className="link-underline pb-0.5 font-medium text-sage-dark"
          >
            Back to sign in
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
