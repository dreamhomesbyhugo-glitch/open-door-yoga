// Sends each booking to two places: the client's inbox (by email, through
// Resend) and the test address from the brief. Each gets one automatic retry.

import type { Booking } from "@/lib/booking";

export const DEFAULT_CAPTURE_URL = "https://aiinnercircle.academy/api/capture/87650490";

export type Config = { resendApiKey?: string; inboxEmail?: string; fromEmail: string; captureUrl: string };
export type Delivery = { inbox: boolean; capture: boolean };

export function configFromEnv(env: Record<string, string | undefined> = process.env): Config {
  return {
    resendApiKey: env.RESEND_API_KEY,
    inboxEmail: env.LEAD_INBOX_EMAIL,
    fromEmail: env.LEAD_FROM_EMAIL || "Open Door Yoga <onboarding@resend.dev>",
    captureUrl: env.LEAD_CAPTURE_URL || DEFAULT_CAPTURE_URL,
  };
}

export function emailText(lead: Booking, submittedAt: string): string {
  return [
    "New booking from the website: FREE first class",
    "",
    `Name: ${lead.name}`,
    `First class: ${lead.firstClass}, ${lead.className}`,
    `When: ${lead.session}`,
    `May consider this plan: ${lead.plans || "none ticked"}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || "not given"}`,
    `Message: ${lead.message || "none"}`,
    "",
    `Sent: ${submittedAt}`,
    `Reference: ${lead.leadId}`,
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");
}

async function attempt(label: string, send: () => Promise<Response>): Promise<boolean> {
  for (let tries = 0; tries < 2; tries++) {
    try {
      const response = await send();
      if (response.ok) return true;
      console.error(`Lead delivery: ${label} answered ${response.status}`);
      if (response.status < 500 && response.status !== 429) return false;
    } catch (error) {
      console.error(`Lead delivery: ${label} failed`, error instanceof Error ? error.message : error);
    }
  }
  return false;
}

export async function deliverLead(
  lead: Booking,
  config: Config,
  submittedAt = new Date().toISOString(),
  fetchImpl: typeof fetch = fetch,
): Promise<Delivery> {
  const inbox = async () => {
    if (!config.resendApiKey || !config.inboxEmail) {
      console.error("Lead delivery: RESEND_API_KEY or LEAD_INBOX_EMAIL is missing");
      return false;
    }
    return attempt("inbox", () =>
      fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          "Content-Type": "application/json",
          // Resend ignores a repeat with the same key, so a retry never emails twice.
          "Idempotency-Key": `booking-${lead.leadId}`,
        },
        body: JSON.stringify({
          from: config.fromEmail,
          to: [config.inboxEmail],
          reply_to: lead.email,
          subject: `FREE first class booking: ${lead.name}, ${lead.className}, ${lead.session}`,
          text: emailText(lead, submittedAt),
        }),
      }),
    );
  };
  const capture = () =>
    attempt("capture", () =>
      fetchImpl(config.captureUrl, {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, submittedAt, source: "open-door-yoga-website" }),
      }),
    );
  const [inboxOk, captureOk] = await Promise.all([inbox(), capture()]);
  return { inbox: inboxOk, capture: captureOk };
}
