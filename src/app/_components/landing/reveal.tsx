"use client";

import { useEffect } from "react";

/** Elemen ber-`data-reveal` muncul halus saat pertama kali terlihat. */
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.reveal = "in";
        observer.unobserve(entry.target);
      }
    });
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      // Yang sudah tampil di layar dibiarkan, supaya tidak berkedip.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.reveal = "wait";
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
