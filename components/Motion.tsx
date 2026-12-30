"use client";

import { useEffect } from "react";

// Sections animate in as they are scrolled to. Anything marked data-reveal moves
// up into place, and children of data-reveal-group follow one after another.
// Visitors who ask for reduced motion get a short fade with no movement.
// Without JavaScript nothing is ever hidden.
export function Motion() {
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add({ full: "(prefers-reduced-motion: no-preference)", calm: "(prefers-reduced-motion: reduce)" }, (context) => {
        const calm = Boolean(context.conditions?.calm);
        const from = calm ? { autoAlpha: 0 } : { autoAlpha: 0, y: 44 };
        const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
        const reveal = (targets: Element[], trigger: Element) =>
          gsap.from(targets, {
            ...from,
            duration: calm ? 0.3 : 0.9,
            ease: "power3.out",
            stagger: calm ? 0 : 0.09,
            clearProps: "all",
            scrollTrigger: { trigger, start: "top 86%", once: true },
          });
        document.querySelectorAll("[data-reveal]").forEach((el) => below(el) && reveal([el], el));
        document.querySelectorAll("[data-reveal-group]").forEach((el) => below(el) && reveal([...el.children], el));
        if (!calm) {
          document.querySelectorAll<HTMLElement>("[data-drift]").forEach((el) => {
            gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
          });
        }
      });
      cleanup = () => media.revert();
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);
  return null;
}
