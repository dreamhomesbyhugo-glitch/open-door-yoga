import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "You're booked", robots: { index: false } };

export default function Booked() {
  return (
    <article className="wrap prose">
      <h1>You&apos;re in.</h1>
      <p className="lead">We&apos;ve got your booking. Isla will email you to confirm the date. Nothing to pay, nothing to buy.</p>
      <p><Link href="/" className="btn btn-navy">Back to the studio</Link></p>
    </article>
  );
}
