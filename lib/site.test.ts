import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { formatPrice, getPrices, parsePrices, withLabels } from "./prices";
import { validateBooking } from "./booking";
import { deliverLead, emailText, type Config } from "./leads";
import { CLASSES, SESSIONS, ZONES, sessionsFor } from "@/content/classes";

const good = {
  leadId: "test-lead-0001", name: "Sam Reid", email: "sam@example.com", phone: "07700 900123",
  classId: "desk-back-rescue", sessionId: "mon-1215", message: "", consent: true, website: "",
};

describe("prices", () => {
  it("shows every row of the CSV, in order, to the penny", () => {
    const raw = readFileSync("content/prices.csv", "utf8").trim().split(/\r?\n/).slice(1);
    expect(getPrices().map((p) => `${p.item},${(p.pence / 100).toFixed(2)}`)).toEqual(raw);
  });
  it("shows a new row under its own name", () => {
    const [row] = withLabels(parsePrices("item,price_gbp\nGift voucher,20\n"));
    expect([row.name, formatPrice(row.pence)]).toEqual(["Gift voucher", "£20.00"]);
  });
  it("marks one price as most popular", () => {
    expect(getPrices().filter((p) => p.popular).map((p) => p.name)).toEqual(["Monthly unlimited"]);
  });
  it("stops the build on a broken price instead of hiding it", () => {
    expect(() => parsePrices("item,price_gbp\nItem 1,abc")).toThrow(/line 2/);
  });
});

describe("timetable", () => {
  it("gives every class and every sore spot a session to book", () => {
    for (const c of CLASSES) expect(sessionsFor(c.id).length).toBeGreaterThan(0);
    for (const z of ZONES) expect(sessionsFor(z.classId).length).toBeGreaterThan(0);
    expect(new Set(ZONES.map((z) => z.classId)).size).toBe(CLASSES.length);
    expect(new Set(SESSIONS.map((s) => s.id)).size).toBe(SESSIONS.length);
  });
});

describe("booking", () => {
  it("accepts a good booking, and needs a phone number", () => {
    expect(validateBooking(good).status).toBe("ok");
    for (const phone of ["", "12345", "call me"]) {
      const r = validateBooking({ ...good, phone });
      expect(r.status === "invalid" && Object.keys(r.errors)).toEqual(["phone"]);
    }
    expect(validateBooking({ ...good, consent: "on" }).status).toBe("ok");
  });
  it("names each field that needs fixing", () => {
    const result = validateBooking({});
    expect(result.status === "invalid" && Object.keys(result.errors).sort()).toEqual(["classId", "consent", "email", "name", "phone", "sessionId"]);
  });
  it("rejects a time that belongs to a different class", () => {
    expect(validateBooking({ ...good, sessionId: "sat-1000" }).status).toBe("invalid");
  });
  it("keeps the plans they may consider, and always books the first class as free", () => {
    const plansOf = (plans: unknown) => {
      const r = validateBooking({ ...good, plans });
      return r.status === "ok" ? [r.data.firstClass, r.data.plans] : r;
    };
    expect(plansOf(undefined)).toEqual(["FREE", ""]);
    expect(plansOf("Monthly unlimited: Every class\nBcc: x")).toEqual(["FREE", "Monthly unlimited: Every class Bcc: x"]);
    expect(plansOf(["Single class: Drop in", "Desk-mate pass"])).toEqual(["FREE", "Single class: Drop in; Desk-mate pass"]);
  });
  it("quietly drops bots", () => expect(validateBooking({ ...good, website: "x" }).status).toBe("spam"));
});

describe("lead delivery", () => {
  const config: Config = { resendApiKey: "k", inboxEmail: "in@example.com", fromEmail: "a@example.com", captureUrl: "https://capture.example/x" };
  const result = validateBooking(good);
  if (result.status !== "ok") throw new Error("fixture");
  it("sends to the inbox and the test address", async () => {
    const f = vi.fn(async () => new Response("{}"));
    expect(await deliverLead(result.data, config, "now", f as unknown as typeof fetch)).toEqual({ inbox: true, capture: true });
    expect(f).toHaveBeenCalledTimes(2);
  });
  it("puts the free class and the plan in the email, without a price", () => {
    const text = emailText({ ...result.data, plans: "Monthly unlimited: Every class, every week" }, "now");
    expect(text).toContain("First class: FREE, Desk Back Rescue");
    expect(text).toContain("May consider this plan: Monthly unlimited: Every class, every week");
    expect(text).not.toContain("£");
    expect(emailText(result.data, "now")).toContain("May consider this plan: none ticked");
  });
  it("still sends one when the other is down, retrying with the same email key", async () => {
    const f = vi.fn(async (url: string) => new Response("", { status: url.includes("resend") ? 500 : 200 }));
    expect(await deliverLead(result.data, config, "now", f as unknown as typeof fetch)).toEqual({ inbox: false, capture: true });
    expect(f).toHaveBeenCalledTimes(3);
  });
});
