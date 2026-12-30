"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CLASSES, sessionById, sessionsFor, classById } from "@/content/classes";
import { SITE } from "@/content/site";
import { validateBooking, type Errors, type FieldName } from "@/lib/booking";
import { chooseClass, chooseSession, useSelection } from "@/lib/selection";

const ORDER: FieldName[] = ["classId", "sessionId", "name", "email", "phone", "consent"];

export function BookingForm() {
  const { classId, sessionId } = useSelection();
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
    const values = { ...Object.fromEntries(new FormData(event.currentTarget)), classId, sessionId, leadId: leadId.current };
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
      <div className="form-card booked">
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
    <form ref={form} className="form-card" action="/api/booking" method="post" onSubmit={submit} noValidate>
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
        {state === "sending" ? "Booking your place…" : "Book my free class"}
      </button>
      <p className="form-note">No card needed.</p>
    </form>
  );
}
