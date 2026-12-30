// What a visitor has picked, shared by the 3D body, the class cards, the
// timetable and the booking form.

import { useSyncExternalStore } from "react";
import { sessionsFor, sessionById, type ZoneId } from "@/content/classes";

export type Selection = { classId: string; sessionId: string; zone: ZoneId | null; plans: string[] };

const EMPTY: Selection = { classId: "", sessionId: "", zone: null, plans: [] };
let current = EMPTY;
const listeners = new Set<() => void>();

function set(next: Selection) {
  current = next;
  listeners.forEach((listener) => listener());
}

// Pass the zone when the choice came from the 3D body, so the class card can say why it matches.
export function chooseClass(classId: string, zone = current.classId === classId ? current.zone : null) {
  const keep = sessionById(current.sessionId)?.classId === classId;
  const only = sessionsFor(classId).length === 1 ? sessionsFor(classId)[0].id : "";
  set({ ...current, classId, sessionId: keep ? current.sessionId : only, zone });
}

export function chooseSession(sessionId: string) {
  const session = sessionById(sessionId);
  if (session) set({ ...current, classId: session.classId, sessionId, zone: current.classId === session.classId ? current.zone : null });
}

// Plans the visitor may consider after the free class. A plan's own link picks
// just that one, and the general free class links clear them.
export const choosePlans = (plans: string[]) => set({ ...current, plans });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSelection = () => useSyncExternalStore(subscribe, () => current, () => EMPTY);
