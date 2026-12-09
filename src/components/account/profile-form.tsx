"use client";

import { useActionState } from "react";
import { Input, Label } from "@/components/ui/input";
import { SubmitButton, FieldError, FormAlert } from "@/components/auth/form-bits";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/lib/actions/account";

const initial: ProfileActionState = {};

export function ProfileForm({
  email,
  fullName,
  phone,
  marketingOptIn,
}: {
  email: string;
  fullName: string;
  phone: string;
  marketingOptIn: boolean;
}) {
  const [state, action] = useActionState(updateProfileAction, initial);

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      {state.ok && state.message && (
        <FormAlert tone="success">{state.message}</FormAlert>
      )}

      <div>
        <Label htmlFor="email">Email address</Label>
        <Input id="email" value={email} disabled readOnly />
        <p className="mt-1.5 text-xs text-muted">
          Contact us if you need to change the email on your account.
        </p>
      </div>

      <div>
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          defaultValue={fullName}
          required
          aria-invalid={!!state.fieldErrors?.fullName}
        />
        <FieldError message={state.fieldErrors?.fullName} />
      </div>

      <div>
        <Label htmlFor="phone">Phone (optional)</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={phone}
          autoComplete="tel"
        />
        <FieldError message={state.fieldErrors?.phone} />
      </div>

      <label className="flex items-start gap-3 rounded-[1rem] border border-line bg-cream-dark/40 px-4 py-3.5 text-sm text-muted transition-colors duration-300 hover:border-sage/40">
        <input
          type="checkbox"
          name="marketingOptIn"
          defaultChecked={marketingOptIn}
          className="mt-0.5 h-4 w-4 rounded border-line accent-sage-dark text-sage-dark focus:ring-sage/40"
        />
        <span>Email me new products and occasional updates.</span>
      </label>

      <SubmitButton className="sm:w-auto sm:px-10">Save changes</SubmitButton>
    </form>
  );
}
