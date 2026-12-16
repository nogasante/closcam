"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export function CountUp({ to, duration = 900 }: { to: number; duration?: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState<{ target: number; value: number } | null>(null);

  useEffect(() => {
    if (reduce !== false) return;
    if (window.matchMedia("(max-width: 1023px)").matches) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown({ target: to, value: Math.round(to * (1 - (1 - t) ** 3)) });
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, duration, reduce]);

  // Show the real number unless an animation toward this same number is running.
  const value = shown && shown.target === to ? shown.value : to;
  return <>{value.toLocaleString("en-GB")}</>;
}
