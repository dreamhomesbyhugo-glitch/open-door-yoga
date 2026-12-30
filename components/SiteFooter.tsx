import Link from "next/link";
import { SITE } from "@/content/site";

export function SiteFooter() {
  const { address } = SITE;
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <h2>Find the door</h2>
          <address>
            {SITE.name}<br />
            {address.street}<br />
            {address.city} {address.postcode}
          </address>
          <p>Five minutes&apos; walk from Queen Street station. Ring the buzzer marked Yoga.</p>
        </div>
        <div>
          <h2>Opening hours</h2>
          <dl className="hours">
            {SITE.hours.map((h) => (
              <div key={h.label}><dt>{h.label}</dt><dd>{h.opens} to {h.closes}</dd></div>
            ))}
            <div><dt>Sunday</dt><dd>Monthly workshop only</dd></div>
          </dl>
        </div>
        <div>
          <h2>Say hello</h2>
          <p><a href={SITE.phoneHref}>{SITE.phone}</a><br /><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          <p>Handy for {SITE.areas.slice(0, -1).join(", ")} and the {SITE.areas.at(-1)}.</p>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>&copy; {new Date().getFullYear()} {SITE.name}</p>
        <Link href="/privacy">Privacy</Link>
      </div>
    </footer>
  );
}
