// Validation for the booking form, shared by the browser and the server.
// The server's answer is the one that counts.

import { classById, sessionById } from "@/content/classes";

export type Booking = {
  leadId: string;
  name: string;
  email: string;
  phone: string;
  classId: string;
  className: string;
  sessionId: string;
  session: string;
  message: string;
  /** Always the free first class. Nobody pays through this form. */
  firstClass: "FREE";
  /** Plans they ticked under "May consider this plan", as "name: short description". */
  plans: string;
  consent: true;
};

export type FieldName = "name" | "email" | "phone" | "classId" | "sessionId" | "consent";
export type Errors = Partial<Record<FieldName, string>>;
export type Result = { status: "ok"; data: Booking } | { status: "invalid"; errors: Errors } | { status: "spam" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?\d{10,14}$/;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// One plan arrives as text, several as a list. Kept short and on one line for the email.
const planList = (value: unknown) =>
  (Array.isArray(value) ? value : [value])
    .slice(0, 12)
    .map((plan) => text(plan, 160).replace(/\s+/g, " "))
    .filter(Boolean)
    .join("; ");

export function validateBooking(raw: unknown): Result {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  // Hidden field that only bots fill in.
  if (text(body.website, 200)) return { status: "spam" };

  const name = text(body.name, 100).replace(/[\r\n]+/g, " ");
  const email = text(body.email, 254);
  const phone = text(body.phone, 24).replace(/[\s()-]/g, "");
  const yogaClass = classById(text(body.classId, 60));
  const session = sessionById(text(body.sessionId, 60));
  const consent = body.consent === true || body.consent === "on" || body.consent === "true";

  const errors: Errors = {};
  if (name.length < 2) errors.name = "Tell us your name.";
  if (!EMAIL.test(email)) errors.email = "Enter an email address, like sam@example.com.";
  if (!phone) errors.phone = "Enter your phone number.";
  else if (!PHONE.test(phone)) errors.phone = "Check the phone number, like 07700 900123.";
  if (!yogaClass) errors.classId = "Choose a class.";
  if (!session || (yogaClass && session.classId !== yogaClass.id)) errors.sessionId = "Choose a day and time.";
  if (!consent) errors.consent = "Tick the box so we can reply to you.";
  if (Object.keys(errors).length || !yogaClass || !session) return { status: "invalid", errors };

  const leadId = text(body.leadId, 64);
  return {
    status: "ok",
    data: {
      leadId: /^[\w-]{8,64}$/.test(leadId) ? leadId : crypto.randomUUID(),
      name,
      email,
      phone,
      classId: yogaClass.id,
      className: yogaClass.name,
      sessionId: session.id,
      session: `${session.day} ${session.time}`,
      message: text(body.message, 1000),
      firstClass: "FREE",
      plans: planList(body.plans),
      consent: true,
    },
  };
}
