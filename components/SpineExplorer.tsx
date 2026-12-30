"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ZONES, classById, sessionsFor, type ZoneId } from "@/content/classes";
import { chooseClass } from "@/lib/selection";
import type { SpineScene } from "@/lib/spine-scene";

const START = 0;

function caption(value: number) {
  if (value < 25) return "Four hours at the desk. Folded like a deckchair.";
  if (value < 60) return "Better. Ribs lifting, shoulders letting go.";
  if (value < 92) return "Nearly there. Keep going.";
  return "That's the feeling. Your first one's free.";
}

export function SpineExplorer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SpineScene | null>(null);
  const touched = useRef(false);
  const [posture, setPosture] = useState(START);
  const [zone, setZone] = useState<ZoneId>("lower-back");
  const [status, setStatus] = useState<"loading" | "ready" | "off">("loading");

  const pickZone = useCallback((next: ZoneId) => {
    touched.current = true;
    setZone(next);
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let cancelled = false;
    let timer = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const update = () => scene.current?.setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });

    const start = async () => {
      try {
        const { createSpineScene } = await import("@/lib/spine-scene");
        if (cancelled) return;
        scene.current = createSpineScene({
          canvas: element,
          calm: calm.matches,
          onDragPosture: (value) => {
            touched.current = true;
            setPosture(Math.round(value * 100));
          },
          onPickZone: pickZone,
        });
        observer.observe(element);
        document.addEventListener("visibilitychange", update);
        setStatus("ready");
        // Unwind part of the way by itself, as an invitation to finish the job.
        timer = window.setTimeout(() => {
          if (!touched.current && !calm.matches) setPosture(55);
        }, 1100);
      } catch {
        // No WebGL on this device: the still picture stays, and the controls still work.
        if (!cancelled) setStatus("off");
      }
    };
    // The 3D code is only fetched once a good part of the stage is on screen.
    // Phones that never scroll this far never download it.
    const arrival = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        arrival.disconnect();
        if ("requestIdleCallback" in window) window.requestIdleCallback(() => !cancelled && void start(), { timeout: 600 });
        else void start();
      },
      { threshold: 0.35 },
    );
    arrival.observe(element);
    return () => {
      cancelled = true;
      arrival.disconnect();
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [pickZone]);

  useEffect(() => scene.current?.setPosture(posture / 100), [posture, status]);
  useEffect(() => scene.current?.setZone(zone), [zone, status]);

  const active = ZONES.find((z) => z.id === zone) ?? ZONES[0];
  const yogaClass = classById(active.classId);
  const sessions = sessionsFor(active.classId);

  return (
    <section className="spine" aria-label="Find the class for your stiff back">
      <div className="spine-stage" data-status={status}>
        <span className="spine-sun" aria-hidden="true" />
        <Image src="/images/spine-still.png" alt="" fill sizes="(min-width: 960px) 45vw, 100vw" className="spine-still" />
        <canvas ref={canvas} className="spine-canvas" aria-hidden="true" />
        <p className="spine-caption" aria-hidden="true">{caption(posture)}</p>
      </div>

      <div className="spine-panel">
        <div className="posture">
          <label htmlFor="posture">Drag to undo the day</label>
          <input
            id="posture"
            type="range"
            min={0}
            max={100}
            step={1}
            value={posture}
            aria-valuetext={caption(posture)}
            style={{ "--fill": `${posture}%` } as React.CSSProperties}
            onChange={(event) => {
              touched.current = true;
              setPosture(Number(event.target.value));
            }}
          />
          <div className="posture-ends" aria-hidden="true">
            <span>Desk slump</span>
            <span>Standing tall</span>
          </div>
        </div>

        <fieldset className="zones">
          <legend>Where are you stiff?</legend>
          <div className="zone-row">
            {ZONES.map((z) => (
              <button key={z.id} type="button" className="zone" aria-pressed={z.id === zone} onClick={() => pickZone(z.id)}>
                {z.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="match" aria-live="polite">
          <div>
            <p className="match-name">{yogaClass?.name}</p>
            <p>{active.note}</p>
            <p className="match-times">
              {sessions.map((s) => `${s.day.slice(0, 3)} ${s.time}`).join(", ")}
            </p>
          </div>
          <a className="btn btn-accent" href="#book" onClick={() => chooseClass(active.classId)}>
            Try it free
          </a>
        </div>
      </div>
    </section>
  );
}
