"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ZONES, classById, sessionsFor, type ZoneId } from "@/content/classes";
import { chooseClass } from "@/lib/selection";
import type { BodyScene } from "@/lib/body-scene";

// The signature moment. First click: the body shows the ache and stretches it.
// Second click: the visitor lands on the class for it, already picked out.
export function BodyExplorer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tag = useRef<HTMLParagraphElement>(null);
  const scene = useRef<BodyScene | null>(null);
  const zoneRef = useRef<ZoneId | null>(null);
  const [zone, setZone] = useState<ZoneId | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "off">("loading");

  const goToClass = useCallback((id: ZoneId) => {
    const target = ZONES.find((z) => z.id === id);
    if (!target) return;
    chooseClass(target.classId, target.id);
    const card = document.getElementById(`class-${target.classId}`);
    if (!card) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }, []);

  const pick = useCallback((next: ZoneId) => {
    if (zoneRef.current === next) return goToClass(next);
    zoneRef.current = next;
    setZone(next);
  }, [goToClass]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let cancelled = false;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const update = () => scene.current?.setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const start = async () => {
      try {
        const { createBodyScene } = await import("@/lib/body-scene");
        if (cancelled) return;
        const made = await createBodyScene({ canvas: element, tag: tag.current, calm: calm.matches, onPick: pick });
        if (cancelled) return made.dispose();
        scene.current = made;
        made.setZone(zoneRef.current);
        observer.observe(element);
        document.addEventListener("visibilitychange", update);
        setStatus("ready");
      } catch {
        // No 3D on this device: the still picture stays, and the buttons still lead to a class.
        if (!cancelled) setStatus("off");
      }
    };
    // The 3D code and model are only fetched once the stage is properly on screen.
    const arrival = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        arrival.disconnect();
        if ("requestIdleCallback" in window) window.requestIdleCallback(() => !cancelled && void start(), { timeout: 600 });
        else void start();
      },
      { threshold: 0.3 },
    );
    arrival.observe(element);
    return () => {
      cancelled = true;
      arrival.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [pick]);

  useEffect(() => scene.current?.setZone(zone), [zone]);

  const active = ZONES.find((z) => z.id === zone);
  const yogaClass = active && classById(active.classId);

  return (
    <section className="body3d" aria-label="Show us where it hurts and find your class">
      <div className="body-stage" data-status={status}>
        <span className="body-halo" aria-hidden="true" />
        <Image src="/images/body-still.png" alt="Anatomical model of the human body seen from behind, showing the spine, bones and muscles" fill priority sizes="(min-width: 960px) 32vw, 240px" className="body-still" />
        <canvas ref={canvas} className="body-canvas" aria-hidden="true" />
        <p ref={tag} className="body-tag" aria-hidden="true" />
      </div>

      <div className="body-panel">
        <fieldset className="zones">
          <legend>Where does it hurt?</legend>
          <div className="zone-row">
            {ZONES.map((z) => (
              <button key={z.id} type="button" className="zone" aria-pressed={z.id === zone} onClick={() => pick(z.id)}>
                {z.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="match" aria-live="polite">
          {active && yogaClass ? (
            <>
              <p className="match-ache"><strong>{active.ache}</strong> {active.help}</p>
              <p className="match-name">{yogaClass.name}</p>
              <p className="match-times">{sessionsFor(active.classId).map((s) => `${s.day.slice(0, 3)} ${s.time}`).join(", ")}</p>
              <button type="button" className="btn btn-accent btn-wide" onClick={() => goToClass(active.id)}>Take me to this class</button>
            </>
          ) : (
            <p className="match-ache">Click the sore spot on the body, or choose it above. We&apos;ll show you the stretch, then the class.</p>
          )}
        </div>
      </div>
    </section>
  );
}
