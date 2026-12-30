"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DELAY = 8000;

/** Carousel geser: pindah tiap 8 detik, berhenti selagi `hold`. */
export function useCarousel(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);

  const go = useCallback(
    (next: number) => {
      const el = track.current;
      if (!el || !count) return;
      const i = (next + count) % count;
      el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
      setIndex(i);
    },
    [count],
  );

  useEffect(() => {
    if (hold || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => go(index + 1), DELAY);
    return () => clearTimeout(timer);
  }, [index, hold, count, go]);

  const onScroll = () => {
    const el = track.current;
    if (el?.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  /** Pasang di tombol, supaya sempat diklik sebelum bergeser. */
  const holdProps = {
    onMouseEnter: () => setHold(true),
    onMouseLeave: () => setHold(false),
    onTouchStart: () => setHold(true),
    onTouchEnd: () => setHold(false),
    onFocus: () => setHold(true),
    onBlur: () => setHold(false),
  };

  return { track, index, go, onScroll, holdProps };
}
