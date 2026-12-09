import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your Natural Intentions Soap account.",
};

export default async function RegisterPage() {
  await connection();
  if (await getCurrentUser()) redirect("/account");

  return (
    <AuthShell
      title={
        <>
          Create your <em>account</em>
        </>
      }
      subtitle="Join Natural Intentions Soap — it only takes a moment."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="link-underline pb-0.5 font-medium text-sage-dark"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
