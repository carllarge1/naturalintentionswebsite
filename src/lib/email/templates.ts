import { formatPrice } from "@/lib/utils";
import { publicEnv } from "@/lib/env";
import { brandColors } from "@/components/brand/colors";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const C = {
  cream: brandColors.cream,
  surface: brandColors.surface,
  sage: brandColors.sage,
  sageLight: brandColors.sageLight,
  sageDark: brandColors.sageDark,
  forest: brandColors.forest,
  forestDeep: brandColors.forestDeep,
  brown: brandColors.brown,
  muted: brandColors.muted,
  line: brandColors.line,
};

function baseLayout({
  previewText,
  heading,
  bodyHtml,
}: {
  previewText: string;
  heading: string;
  bodyHtml: string;
}): string {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:${C.cream};font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:${C.forest};">
<span style="display:none;visibility:hidden;opacity:0;height:0;width:0">${esc(previewText)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream};padding:28px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.surface};border:1px solid ${C.line};border-radius:16px;overflow:hidden;">
<tr><td style="background:${C.forestDeep};padding:22px 32px;">
<div style="color:${C.cream};font-size:18px;font-weight:600;letter-spacing:.3px;">Natural Intentions Soap</div>
<div style="color:${C.sageLight};font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-top:2px;">Handmade · Est. 2009</div>
</td></tr>
<tr><td style="padding:32px;">
<h1 style="margin:0 0 16px;font-size:22px;color:${C.forest};">${esc(heading)}</h1>
${bodyHtml}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid ${C.line};background:${C.cream};">
<p style="margin:0;font-size:12px;color:${C.muted};line-height:1.6;">
Natural Intentions Soap · Australia<br>
Questions? Reply to this email or contact
<a href="mailto:${publicEnv.businessEmail}" style="color:${C.sageDark};">${publicEnv.businessEmail}</a>.
</p>
</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string): string {
  return `<a href="${href}" style="display:inline-block;background:${C.forest};color:${C.cream};text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:600;">${esc(label)}</a>`;
}

function p(text: string): string {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:${C.muted};">${text}</p>`;
}

/* ------------------------------------------------------------- Orders ------ */

type EmailItem = {
  name: string;
  variantLabel: string | null;
  quantity: number;
  lineTotalCents: number;
};

function itemsTable(
  items: EmailItem[],
  subtotalCents: number,
  shippingCents: number,
  totalCents: number,
): string {
  const rows = items
    .map(
      (it) => `<tr>
<td style="padding:8px 0;font-size:14px;color:${C.forest};">${it.quantity} × ${esc(it.name)}${
        it.variantLabel ? ` <span style="color:${C.muted};">(${esc(it.variantLabel)})</span>` : ""
      }</td>
<td style="padding:8px 0;font-size:14px;color:${C.forest};text-align:right;">${formatPrice(it.lineTotalCents)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line};margin:8px 0 16px;">
${rows}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="font-size:14px;color:${C.muted};padding:2px 0;">Subtotal</td><td style="text-align:right;font-size:14px;color:${C.muted};">${formatPrice(subtotalCents)}</td></tr>
<tr><td style="font-size:14px;color:${C.muted};padding:2px 0;">Shipping</td><td style="text-align:right;font-size:14px;color:${C.muted};">${shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</td></tr>
<tr><td style="font-size:16px;color:${C.forest};font-weight:700;padding:8px 0 0;">Total</td><td style="text-align:right;font-size:16px;color:${C.forest};font-weight:700;padding-top:8px;">${formatPrice(totalCents)}</td></tr>
</table>`;
}

export function orderConfirmationEmail(o: {
  orderNumber: string;
  items: EmailItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  orderUrl: string;
}): { subject: string; html: string } {
  return {
    subject: `Order confirmed — ${o.orderNumber}`,
    html: baseLayout({
      previewText: `Thanks for your order ${o.orderNumber}`,
      heading: "Thank you for your order",
      bodyHtml:
        p(`We've received your order <strong style="color:${C.forest}">${esc(o.orderNumber)}</strong> and we're getting it ready. Here's a summary:`) +
        itemsTable(o.items, o.subtotalCents, o.shippingCents, o.totalCents) +
        `<div style="margin-top:20px">${button(o.orderUrl, "View your order")}</div>`,
    }),
  };
}

export function orderStatusEmail(o: {
  orderNumber: string;
  statusLabel: string;
  note?: string | null;
  trackingNumber?: string | null;
  carrier?: string | null;
  orderUrl: string;
}): { subject: string; html: string } {
  const tracking = o.trackingNumber
    ? p(`Tracking: <strong style="color:${C.forest}">${esc(o.trackingNumber)}</strong>${o.carrier ? ` (${esc(o.carrier)})` : ""}`)
    : "";
  return {
    subject: `Update on your order ${o.orderNumber} — ${o.statusLabel}`,
    html: baseLayout({
      previewText: `Your order ${o.orderNumber} is now ${o.statusLabel}`,
      heading: `Your order is ${o.statusLabel.toLowerCase()}`,
      bodyHtml:
        p(`Order <strong style="color:${C.forest}">${esc(o.orderNumber)}</strong> has been updated to <strong style="color:${C.forest}">${esc(o.statusLabel)}</strong>.`) +
        (o.note ? p(esc(o.note)) : "") +
        tracking +
        `<div style="margin-top:20px">${button(o.orderUrl, "Track your order")}</div>`,
    }),
  };
}

export function welcomeEmail(o: {
  name: string;
  shopUrl: string;
}): { subject: string; html: string } {
  return {
    subject: "Welcome to Natural Intentions Soap",
    html: baseLayout({
      previewText: "Welcome to Natural Intentions Soap",
      heading: `Welcome${o.name ? `, ${esc(o.name)}` : ""}`,
      bodyHtml:
        p("Thank you for creating an account. We're a small, family-run business making natural soaps and personal-care products by hand — created with purpose since 2009.") +
        p("Your account lets you track orders, manage subscriptions and check out faster.") +
        `<div style="margin-top:20px">${button(o.shopUrl, "Explore the shop")}</div>`,
    }),
  };
}

/* ------------------------------------------------------------ Contact ------ */

export function contactNotificationEmail(m: {
  name: string;
  email: string;
  category: string;
  subject?: string | null;
  message: string;
  orderNumber?: string | null;
}): { subject: string; html: string } {
  return {
    subject: `New ${m.category} enquiry from ${m.name}`,
    html: baseLayout({
      previewText: `New enquiry from ${m.name}`,
      heading: "New website enquiry",
      bodyHtml:
        p(`<strong style="color:${C.forest}">From:</strong> ${esc(m.name)} (${esc(m.email)})`) +
        p(`<strong style="color:${C.forest}">Type:</strong> ${esc(m.category)}${m.orderNumber ? ` · Order ${esc(m.orderNumber)}` : ""}`) +
        (m.subject ? p(`<strong style="color:${C.forest}">Subject:</strong> ${esc(m.subject)}`) : "") +
        `<div style="background:${C.cream};border:1px solid ${C.line};border-radius:10px;padding:14px;font-size:14px;color:${C.forest};white-space:pre-wrap;">${esc(m.message)}</div>`,
    }),
  };
}

export function contactAckEmail(m: {
  name: string;
}): { subject: string; html: string } {
  return {
    subject: "We've received your message",
    html: baseLayout({
      previewText: "Thanks for getting in touch",
      heading: `Thanks for getting in touch${m.name ? `, ${esc(m.name)}` : ""}`,
      bodyHtml:
        p("We've received your message and will get back to you as soon as we can.") +
        p("Natural Intentions Soap"),
    }),
  };
}

/* --------------------------------------------------------- Newsletter ------ */

export function newsletterConfirmEmail(o: {
  confirmUrl: string;
}): { subject: string; html: string } {
  return {
    subject: "Please confirm your subscription",
    html: baseLayout({
      previewText: "Confirm your newsletter subscription",
      heading: "One more step",
      bodyHtml:
        p("Please confirm you'd like to receive occasional updates and new product announcements from Natural Intentions Soap.") +
        `<div style="margin:18px 0">${button(o.confirmUrl, "Confirm subscription")}</div>` +
        p(`<span style="font-size:12px;">If you didn't request this, you can ignore this email.</span>`),
    }),
  };
}

/* -------------------------------------------------------- Subscriptions ---- */

export function subscriptionConfirmationEmail(o: {
  amountCents: number;
  manageUrl: string;
}): { subject: string; html: string } {
  return {
    subject: "Your monthly subscription is active",
    html: baseLayout({
      previewText: "Your subscription is active",
      heading: "Your subscription is active 🌿",
      bodyHtml:
        p(`Thank you! Your monthly subscription is now active at <strong style="color:${C.forest}">${formatPrice(o.amountCents)}/month</strong>. We'll send your delivery each billing cycle.`) +
        `<div style="margin-top:20px">${button(o.manageUrl, "Manage subscription")}</div>`,
    }),
  };
}

export function subscriptionPaymentFailedEmail(o: {
  manageUrl: string;
}): { subject: string; html: string } {
  return {
    subject: "Action needed: subscription payment failed",
    html: baseLayout({
      previewText: "Your subscription payment failed",
      heading: "We couldn't process your payment",
      bodyHtml:
        p("Your most recent subscription payment didn't go through. Please update your payment details so your deliveries can continue.") +
        `<div style="margin-top:20px">${button(o.manageUrl, "Update payment")}</div>`,
    }),
  };
}
