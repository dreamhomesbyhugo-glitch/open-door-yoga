"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CLASSES, sessionById, sessionsFor, classById } from "@/content/classes";
import { SITE } from "@/content/site";
import { validateBooking, type Errors, type FieldName } from "@/lib/booking";
import { chooseClass, choosePlans, chooseSession, useSelection } from "@/lib/selection";

const ORDER: FieldName[] = ["classId", "sessionId", "name", "email", "phone", "consent"];

export type PlanOption = { item: string; name: string; detail: string };

// Plans are shown without prices: this form only ever books the free first class.
export function BookingForm({ plans }: { plans: PlanOption[] }) {
  const { classId, sessionId, plans: picked } = useSelection();
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");
  const [booked, setBooked] = useState({ name: "", what: "", when: "" });
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  // The same reference is reused if the visitor tries again, so nobody is booked twice.
  const leadId = useRef("");

  useEffect(() => {
    if (state === "done") done.current?.focus();
  }, [state]);

  function showErrors(next: Errors) {
    setErrors(next);
    const first = ORDER.find((name) => next[name]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    setProblem("");
    leadId.current ||= crypto.randomUUID();
    const data = new FormData(event.currentTarget);
    const values = { ...Object.fromEntries(data), plans: data.getAll("plans"), classId, sessionId, leadId: leadId.current };
    const check = validateBooking(values);
    if (check.status === "invalid") return showErrors(check.errors);
    setErrors({});
    setState("sending");
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { ok: boolean; errors?: Errors; message?: string };
      if (result.ok) {
        const session = sessionById(sessionId);
        setBooked({
          name: String((values as Record<string, unknown>).name ?? "").trim().split(" ")[0],
          what: classById(classId)?.name ?? "",
          when: session ? `${session.day} at ${session.time}` : "",
        });
        leadId.current = "";
        setState("done");
        return;
      }
      setState("idle");
      if (result.errors) showErrors(result.errors);
      else setProblem(result.message ?? "");
    } catch {
      setState("idle");
      setProblem(`We couldn't reach the studio. Check your connection and try again, or ring us on ${SITE.phone}.`);
    }
  }

  if (state === "done") {
    return (
      <div id="booking-form" className="form-card booked">
        <h3 ref={done} tabIndex={-1}>You&apos;re in, {booked.name}.</h3>
        <p>
          We&apos;ve got you down for <strong>{booked.what}</strong> on <strong>{booked.when}</strong>. Isla will email you to
          confirm the date. Nothing to pay, nothing to buy.
        </p>
        <button type="button" className="btn btn-outline" onClick={() => setState("idle")}>
          Book another place
        </button>
      </div>
    );
  }

  const field = (name: FieldName) => ({
    id: `f-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
  });
  const error = (name: FieldName) => errors[name] && <p className="field-error" id={`e-${name}`}>{errors[name]}</p>;

  return (
    <form ref={form} id="booking-form" className="form-card" action="/api/booking" method="post" onSubmit={submit} noValidate>
      <fieldset className="choice-box choice-free">
        <legend>Your first class</legend>
        <label className="choice">
          <input type="radio" name="firstClass" value="FREE" defaultChecked />
          <span><strong>FREE first class</strong> <small>Nothing to pay, no card needed</small></span>
        </label>
        <div className="field">
          <label htmlFor="f-classId">Which class?</label>
          <select {...field("classId")} value={classId} onChange={(e) => chooseClass(e.target.value)}>
            <option value="">Choose a class</option>
            {CLASSES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}: {c.goodFor.toLowerCase()}</option>
            ))}
          </select>
          {error("classId")}
        </div>

        <div className="field">
          <label htmlFor="f-sessionId">Which day?</label>
          <select {...field("sessionId")} value={sessionId} onChange={(e) => chooseSession(e.target.value)}>
            <option value="">Choose a day and time</option>
            {(classId ? sessionsFor(classId) : CLASSES.flatMap((c) => sessionsFor(c.id))).map((s) => (
              <option key={s.id} value={s.id}>
                {s.day} {s.time}, {s.minutes} minutes{classId ? "" : ` (${classById(s.classId)?.name})`}
              </option>
            ))}
          </select>
          {error("sessionId")}
        </div>
      </fieldset>

      <fieldset className="choice-box" aria-describedby="plans-note">
        <legend>May consider this plan <span className="optional">(optional)</span></legend>
        <p id="plans-note" className="choice-note">For after your free class. It won&apos;t sign you up.</p>
        {plans.map((p) => (
          <label key={p.item} className="choice">
            <input
              type="checkbox"
              name="plans"
              value={p.detail ? `${p.name}: ${p.detail}` : p.name}
              checked={picked.includes(p.item)}
              onChange={(e) => choosePlans(e.target.checked ? [...picked, p.item] : picked.filter((item) => item !== p.item))}
            />
            <span><strong>{p.name}</strong> {p.detail && <small>{p.detail}</small>}</span>
          </label>
        ))}
      </fieldset>

      <div className="field-pair">
        <div className="field">
          <label htmlFor="f-name">Your name</label>
          <input {...field("name")} type="text" autoComplete="name" maxLength={100} />
          {error("name")}
        </div>
        <div className="field">
          <label htmlFor="f-email">Email</label>
          <input {...field("email")} type="email" autoComplete="email" inputMode="email" maxLength={254} />
          {error("email")}
        </div>
      </div>

      <div className="field">
        <label htmlFor="f-phone">Phone <span className="optional">(optional)</span></label>
        <input {...field("phone")} type="tel" autoComplete="tel" maxLength={24} />
        {error("phone")}
      </div>

      <div className="field">
        <label htmlFor="f-message">Anything we should know? <span className="optional">(optional)</span></label>
        <textarea id="f-message" name="message" rows={3} maxLength={1000} placeholder="Old injury, bad knee, first-day nerves" />
      </div>

      <div className="trap" aria-hidden="true">
        <label htmlFor="f-website">Leave this empty</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <div className="consent">
          <input {...field("consent")} type="checkbox" />
          <label htmlFor="f-consent">
            You can use these details to arrange my class, as set out in the <Link href="/privacy">privacy page</Link>.
          </label>
        </div>
        {error("consent")}
      </div>

      {problem && <p className="form-problem" role="alert">{problem}</p>}
      <button type="submit" className="btn btn-accent btn-wide" aria-disabled={state === "sending"}>
        {state === "sending" ? "Booking your place…" : "Book my first FREE class"}
      </button>
    </form>
  );
}
