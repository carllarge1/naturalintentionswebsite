import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Natural Intentions Soap account.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(next ?? "/account");

  return (
    <AuthShell
      title={
        <>
          Welcome <em>back</em>
        </>
      }
      subtitle="Sign in to track orders, manage subscriptions and check out faster."
      footer={
        <>
          New here?{" "}
          <Link
            href="/register"
            className="link-underline pb-0.5 font-medium text-sage-dark"
          >
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm next={next} />
    </AuthShell>
  );
}
