"use client";

import type { ReactNode } from "react";
import { chooseClass, chooseSession, useSelection } from "@/lib/selection";

// A link to the booking form that also fills in the class, or the class and time.
export function SelectLink({ classId, sessionId, className, label, children }: {
  classId?: string;
  sessionId?: string;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const selection = useSelection();
  const chosen = Boolean(sessionId) && selection.sessionId === sessionId;
  return (
    <a
      href="#book"
      className={className}
      aria-label={label}
      data-chosen={chosen || undefined}
      onClick={() => {
        if (sessionId) chooseSession(sessionId);
        else if (classId) chooseClass(classId);
      }}
    >
      {children}
    </a>
  );
}
