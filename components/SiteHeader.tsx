"use client";

import { choosePlans } from "@/lib/selection";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const LINKS = [
  ["/#classes", "Classes"],
  ["/#timetable", "Timetable"],
  ["/#prices", "Prices"],
  ["/#bring", "What to bring"],
  ["/#teacher", "Your teacher"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header
      className="site-header"
      data-open={open || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <div className="wrap header-row">
        <Link href="/" className="logo" aria-label="Open Door Yoga, home">
          <Image src="/logo.svg" alt="" width={232} height={58} priority unoptimized />
        </Link>
        <nav id="menu" className="menu" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="nav-link" onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
        <Link href="/#booking-form" className="btn btn-accent btn-small" onClick={() => { setOpen(false); choosePlans([]); }}>First class FREE</Link>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
