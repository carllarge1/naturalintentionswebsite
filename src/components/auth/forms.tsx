"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Input, Label } from "@/components/ui/input";
import {
  signInAction,
  signUpAction,
  requestPasswordResetAction,
  updatePasswordAction,
} from "@/lib/actions/auth";
import type { AuthActionState } from "@/lib/validation/auth";
import {
  SubmitButton,
  FieldError,
  FormAlert,
  PasswordField,
} from "@/components/auth/form-bits";

const initial: AuthActionState = {};

/* -------------------------------------------------------------- Sign in --- */
export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signInAction, initial);
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      <input type="hidden" name="next" value={next ?? "/account"} />
      <div>
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={!!state.fieldErrors?.email}
        />
        <FieldError message={state.fieldErrors?.email} />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <span />
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-sage-dark hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordField error={state.fieldErrors?.password} />
      </div>
      <SubmitButton>Sign in</SubmitButton>
    </form>
  );
}

/* ---------------------------------------------------------------- Sign up -- */
export function SignUpForm() {
  const [state, action] = useActionState(signUpAction, initial);

  if (state.ok && state.message) {
    return <FormAlert tone="success">{state.message}</FormAlert>;
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      <div>
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          required
          aria-invalid={!!state.fieldErrors?.fullName}
        />
        <FieldError message={state.fieldErrors?.fullName} />
      </div>
      <div>
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={!!state.fieldErrors?.email}
        />
        <FieldError message={state.fieldErrors?.email} />
      </div>
      <PasswordField
        autoComplete="new-password"
        hint="At least 8 characters, including a letter and a number."
        error={state.fieldErrors?.password}
      />
      <label className="flex items-start gap-2.5 text-sm text-muted">
        <input
          type="checkbox"
          name="marketingOptIn"
          className="mt-0.5 h-4 w-4 rounded border-line text-sage-dark focus:ring-sage/40"
        />
        <span>
          Email me new products and occasional updates. You can unsubscribe any
          time.
        </span>
      </label>
      <SubmitButton>Create account</SubmitButton>
      <p className="text-xs text-muted">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="text-sage-dark underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-sage-dark underline">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}

/* -------------------------------------------------------- Forgot password -- */
export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordResetAction, initial);

  if (state.ok && state.message) {
    return <FormAlert tone="success">{state.message}</FormAlert>;
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      <div>
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={!!state.fieldErrors?.email}
        />
        <FieldError message={state.fieldErrors?.email} />
      </div>
      <SubmitButton>Send reset link</SubmitButton>
    </form>
  );
}

/* --------------------------------------------------------- Reset password -- */
export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePasswordAction, initial);
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      <PasswordField
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters, including a letter and a number."
        error={state.fieldErrors?.password}
      />
      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm new password"
        autoComplete="new-password"
        error={state.fieldErrors?.confirmPassword}
      />
      <SubmitButton>Update password</SubmitButton>
    </form>
  );
}
