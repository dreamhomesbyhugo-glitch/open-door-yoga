import { validateBooking } from "@/lib/booking";
import { configFromEnv, deliverLead } from "@/lib/leads";
import { SITE } from "@/content/site";

export async function POST(request: Request) {
  // The page sends JSON. A plain form post also works, for browsers without JavaScript.
  const isJson = (request.headers.get("content-type") ?? "").includes("application/json");
  let body: unknown;
  try {
    if (isJson) body = await request.json();
    else {
      const form = await request.formData();
      body = { ...Object.fromEntries(form), plans: form.getAll("plans") };
    }
  } catch {
    return Response.json({ ok: false, message: "We couldn't read that booking. Please try again." }, { status: 400 });
  }
  const answer = (status: number, data: object, path: string) =>
    isJson ? Response.json(data, { status }) : Response.redirect(new URL(path, request.url), 303);

  const result = validateBooking(body);
  if (result.status === "spam") return answer(200, { ok: true }, "/booked");
  if (result.status === "invalid") return answer(422, { ok: false, errors: result.errors }, "/?check=1#book");

  const delivered = await deliverLead(result.data, configFromEnv());
  // The booking is safe if either copy arrived, so don't alarm the visitor.
  // A single failure is logged and reported in "delivered".
  if (!delivered.inbox && !delivered.capture) {
    const message = `Your booking didn't go through. Try again, or ring us on ${SITE.phone}.`;
    return answer(502, { ok: false, message }, "/?failed=1#book");
  }
  return answer(200, { ok: true, delivered }, "/booked");
}
