"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { YogaClass } from "@/content/classes";

const SIZES = "(min-width: 1240px) 20rem, (min-width: 640px) 45vw, 100vw";

// One person, before and after class. Slide right and the ache gives way to relief.
// The slider is a normal range input, so it also works with a keyboard and screen readers.
// `play` runs it from before to after once, for visitors arriving from the 3D body.
export function BeforeAfter({ yogaClass, play }: { yogaClass: YogaClass; play: boolean }) {
  const [value, setValue] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const touched = useRef(false);

  const glide = useCallback((stops: number[], wait: number) => {
    cancelAnimationFrame(frame.current);
    const leg = 1100;
    let start = 0;
    const step = (now: number) => {
      start ||= now + wait;
      const time = Math.max(0, now - start) / leg;
      const i = Math.min(Math.floor(time), stops.length - 2);
      const part = Math.min(time - i, 1);
      const eased = part * part * (3 - 2 * part);
      setValue(Math.round(stops[i] + (stops[i + 1] - stops[i]) * eased));
      if (time < stops.length - 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  const move = (next: number) => {
    touched.current = true;
    cancelAnimationFrame(frame.current);
    setValue(Math.round(Math.min(100, Math.max(0, next))));
  };

  // The first time a picture is seen it slides a little way and back, to show that it moves.
  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!touched.current) glide([0, 45, 0], 700);
      },
      { threshold: 0.75 },
    );
    seen.observe(element);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [glide]);

  useEffect(() => {
    if (!play || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    touched.current = true;
    glide([0, 100], 1100);
  }, [play, glide]);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    move(((event.clientX - box.left) / box.width) * 100);
  };

  return (
    <div ref={root} className="ba" style={{ "--p": `${value}%` } as React.CSSProperties}>
      <div className="ba-photo" onPointerDown={drag} onPointerMove={drag}>
        <Image src={yogaClass.before.image} alt={`Before: ${yogaClass.before.alt}`} fill sizes={SIZES} draggable={false} />
        <div className="ba-after">
          <Image src={yogaClass.after.image} alt={`After: ${yogaClass.after.alt}`} fill sizes={SIZES} draggable={false} />
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(event) => move(Number(event.target.value))}
        aria-label={`${yogaClass.name}: slide from before to after class`}
        aria-valuetext={value < 15 ? "Before" : value > 85 ? "After" : `${value}% of the way to after`}
      />
      <div className="ba-ends" aria-hidden="true">
        <span data-on={value < 50 || undefined}>Before</span>
        <span data-on={value >= 50 || undefined}>After</span>
      </div>
    </div>
  );
}
