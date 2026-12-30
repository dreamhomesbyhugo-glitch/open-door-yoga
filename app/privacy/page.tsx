import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Open Door Yoga does with the details you send us.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <article className="wrap prose">
      <h1>Privacy</h1>
      <p className="lead">We ask for as little as we can, use it to sort out your class, and never sell it.</p>
      <p>Last updated 30 December 2026.</p>

      <h2>Who we are</h2>
      <p>
        {SITE.name}, {SITE.address.street}, {SITE.address.city} {SITE.address.postcode}. Isla Rennie looks after your
        information. Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or ring <a href={SITE.phoneHref}>{SITE.phone}</a>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Your name and email address, and your phone number if you give it.</li>
        <li>The class and time you chose, and any plan you said you may consider.</li>
        <li>Anything you write in the message box. If you mention an injury or health condition, we use it only to teach you safely.</li>
        <li>Anonymous visitor counts, which don&apos;t use cookies or identify you.</li>
      </ul>

      <h2>Why we&apos;re allowed to use it</h2>
      <p>You ask us to when you tick the box and send the form. You can change your mind at any time by emailing us.</p>

      <h2>Who else sees it</h2>
      <p>
        Your booking passes through the companies that host this website and deliver our email and booking records. They only
        handle it on our behalf. Some are based outside the UK and use approved safeguards.
      </p>

      <h2>How long we keep it</h2>
      <p>Twelve months after your last class or message, then we delete it.</p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your information, and we&apos;ll do it within one month. If you&apos;re unhappy with
        how we handle it, you can complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk">ico.org.uk</a>.
      </p>
      <p><Link href="/#book" className="btn btn-navy">Back to booking</Link></p>
    </article>
  );
}
