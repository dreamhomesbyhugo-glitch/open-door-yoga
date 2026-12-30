// The class and time a visitor has picked, shared by the spine, the class
// cards, the timetable and the booking form.

import { useSyncExternalStore } from "react";
import { sessionsFor, sessionById } from "@/content/classes";

export type Selection = { classId: string; sessionId: string };

const EMPTY: Selection = { classId: "", sessionId: "" };
let current = EMPTY;
const listeners = new Set<() => void>();

function set(next: Selection) {
  current = next;
  listeners.forEach((listener) => listener());
}

export function chooseClass(classId: string) {
  const keep = sessionById(current.sessionId)?.classId === classId;
  const only = sessionsFor(classId).length === 1 ? sessionsFor(classId)[0].id : "";
  set({ classId, sessionId: keep ? current.sessionId : only });
}

export function chooseSession(sessionId: string) {
  const session = sessionById(sessionId);
  if (session) set({ classId: session.classId, sessionId });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSelection = () => useSyncExternalStore(subscribe, () => current, () => EMPTY);
