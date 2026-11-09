"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/** Newsletter signup — double opt-in via /api/newsletter/subscribe + Resend. */
export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setState("sending");
    setMessage(null);
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setState("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setState("done");
      setMessage(data.message ?? "Please check your email to confirm.");
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  if (state === "done") {
    return <p className="text-sm text-sage-dark">{message}</p>;
  }

  return (
    <form
      onSubmit={onSubmit}
      className={compact ? "flex gap-2" : "flex flex-col gap-3 sm:flex-row"}
      noValidate
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <Input
        id="newsletter-email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (state === "error") setState("idle");
        }}
        className={compact ? "bg-surface" : "sm:flex-1"}
        aria-invalid={state === "error"}
      />
      <Button type="submit" size={compact ? "sm" : "md"} disabled={state === "sending"}>
        {state === "sending" ? "…" : "Subscribe"}
      </Button>
      {state === "error" && message && (
        <p className="w-full text-xs text-brown">{message}</p>
      )}
    </form>
  );
}
