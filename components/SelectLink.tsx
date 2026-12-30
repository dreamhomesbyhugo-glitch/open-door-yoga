"use client";

import type { ReactNode } from "react";
import { chooseClass, choosePlans, chooseSession, useSelection } from "@/lib/selection";

// A link to the booking form that also fills in the class, the class and time, or
// the plan they may consider. "freeOnly" starts with just the free first class.
export function SelectLink({ classId, sessionId, plan, freeOnly, className, label, children }: {
  classId?: string;
  sessionId?: string;
  plan?: string;
  freeOnly?: boolean;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const selection = useSelection();
  const chosen = Boolean(sessionId) && selection.sessionId === sessionId;
  return (
    <a
      href="#booking-form"
      className={className}
      aria-label={label}
      data-chosen={chosen || undefined}
      onClick={() => {
        if (plan) choosePlans([plan]);
        else if (freeOnly) choosePlans([]);
        else if (sessionId) chooseSession(sessionId);
        else if (classId) chooseClass(classId);
      }}
    >
      {children}
    </a>
  );
}
