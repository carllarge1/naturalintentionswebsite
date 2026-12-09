"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Flourish } from "@/components/brand/botanicals";

/** Contact enquiry form — posts to /api/contact (Resend-backed). */
export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      category: String(form.get("category") ?? "general"),
      order_number: String(form.get("order_number") ?? ""),
      message: String(form.get("message") ?? ""),
      company: String(form.get("company") ?? ""),
    };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (payload.message.trim().length < 10) {
      setError("Please add a little more detail to your message.");
      return;
    }

    setError(null);
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Something went wrong. Please try again.");
        setStatus("idle");
        return;
      }
      setStatus("done");
    } catch {
      setError("Network error. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="flex h-full min-h-72 flex-col items-center justify-center rounded-[1.5rem] border border-sage/40 bg-sage/10 p-10 text-center sm:p-14">
        <Flourish className="mb-5" />
        <h3 className="font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-3xl">
          Thank <em>you</em>
        </h3>
        <p className="mt-3 max-w-sm leading-relaxed text-muted">
          Your message has been sent. We&apos;ll get back to you as soon as we can.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[1.5rem] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-9"
      noValidate
    >
      <h2 className="font-serif text-[1.6rem] leading-[1.08] text-forest sm:text-[1.8rem]">
        Send us a <em>message</em>
      </h2>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Your name</Label>
          <Input id="name" name="name" required autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>

      <div className="mt-6">
        <Label htmlFor="category">What is your enquiry about?</Label>
        <select
          id="category"
          name="category"
          defaultValue="general"
          className="flex h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-ink shadow-sm transition-colors focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        >
          <option value="general">General enquiry</option>
          <option value="order">Order enquiry</option>
          <option value="subscription">Subscription enquiry</option>
        </select>
      </div>

      <div className="mt-6">
        <Label htmlFor="order_number">Order number (optional)</Label>
        <Input id="order_number" name="order_number" placeholder="e.g. NISR-2026-00001" />
      </div>

      <div className="mt-6">
        <Label htmlFor="message">Your message</Label>
        <Textarea id="message" name="message" required rows={6} />
      </div>

      {/* Honeypot (hidden from users) */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <p role="alert" className="mt-5 text-sm text-brown">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={status === "sending"} className="mt-7 w-full sm:w-auto">
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Sending…
          </>
        ) : (
          "Send message"
        )}
      </Button>
    </form>
  );
}
