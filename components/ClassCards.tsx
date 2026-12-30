"use client";

import { BeforeAfter } from "@/components/BeforeAfter";
import { SelectLink } from "@/components/SelectLink";
import { CLASSES, ZONES, sessionsFor } from "@/content/classes";
import { useSelection } from "@/lib/selection";

// The four classes. When someone arrives from the 3D body, their class lights up
// and says which ache it is for.
export function ClassCards() {
  const { classId, zone } = useSelection();
  const from = ZONES.find((z) => z.id === zone);
  return (
    <div className="class-grid" data-reveal-group>
      {CLASSES.map((c) => {
        const match = from && classId === c.id;
        return (
          <article key={c.id} id={`class-${c.id}`} className="class-card" tabIndex={-1} data-match={match || undefined} aria-labelledby={`name-${c.id}`}>
            <div className="class-photo">
              <BeforeAfter yogaClass={c} play={Boolean(match)} />
              {match && <p className="class-match">Your class for {from.match}</p>}
            </div>
            <h3 id={`name-${c.id}`}>{c.name}</h3>
            <p className="class-for">{c.goodFor}</p>
            <p>{c.description}</p>
            <p className="class-when">{sessionsFor(c.id).map((s) => `${s.day.slice(0, 3)} ${s.time}`).join(", ")}</p>
            <SelectLink classId={c.id} className="text-link" label={`Try your first class FREE: ${c.name}`}>Try your first class FREE</SelectLink>
          </article>
        );
      })}
    </div>
  );
}
