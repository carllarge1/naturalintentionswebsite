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
      title="Create your account"
      subtitle="Join Natural Intentions Soap — it only takes a moment."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-sage-dark hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
