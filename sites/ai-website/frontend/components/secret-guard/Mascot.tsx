"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { livenMascot, mascotHtml, type Look, type Mood, type Signal } from "./mascot";

/** La mascotte de l'application, vivante : elle cligne, suit le pointeur et réagit à son humeur. */
export function Mascot({ mood, signal, look = "standard", mini, size, className = "" }: { mood: Mood; signal?: Signal; look?: Look; mini?: boolean; size?: number; className?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const alive = useRef<ReturnType<typeof livenMascot> | null>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const html = useMemo(() => ({ __html: mascotHtml(`xm${id}`, look) }), [id, look]);
  const first = useRef(mood);
  useEffect(() => {
    if (!host.current) return;
    alive.current = livenMascot(host.current);
    return () => { alive.current?.destroy(); alive.current = null; };
  }, []);
  useEffect(() => { alive.current?.mood(mood); }, [mood]);
  return (
    <span
      ref={host}
      className={`xm ${className}`}
      data-mood={first.current}
      data-signal={signal}
      data-mini={mini || undefined}
      style={size ? ({ "--size": `${size}px` } as React.CSSProperties) : undefined}
      aria-hidden="true"
      dangerouslySetInnerHTML={html}
    />
  );
}
