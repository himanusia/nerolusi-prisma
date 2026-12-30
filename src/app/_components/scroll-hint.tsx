"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Area gulir dengan batang scroll yang selalu terlihat. Scrollbar bawaan HP
 * disembunyikan sistem (terutama iPhone), jadi batangnya digambar sendiri.
 */
export default function ScrollHint({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ top: number; height: number } | null>(null);

  const update = () => {
    const el = box.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    if (scrollHeight <= clientHeight + 1) return setBar(null);
    const track = clientHeight - 16; // jarak atas dan bawah batang
    const height = Math.max((track * clientHeight) / scrollHeight, 40);
    const top =
      (scrollTop / (scrollHeight - clientHeight)) * (track - height);
    setBar({ top, height });
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative">
      <div
        ref={box}
        onScroll={update}
        className="max-h-[70dvh] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div>{children}</div>
      </div>
      {bar && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-1.5 top-2 w-1.5 rounded-full bg-nero-tint2"
        >
          <div
            className="absolute w-full rounded-full bg-nero-green"
            style={{ top: bar.top, height: bar.height }}
          />
        </div>
      )}
    </div>
  );
}
