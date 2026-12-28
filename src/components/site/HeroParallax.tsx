"use client";

import { useEffect, useRef } from "react";

/** Menggeser setiap lapisan [data-speed] di dalamnya sesuai posisi scroll. Mati jika pengguna memilih gerakan minimal. */
export function HeroParallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia("(max-width: 640px)");
    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-speed]"));
    let raf = 0;

    const draw = () => {
      raf = 0;
      const y = Math.min(Math.max(window.scrollY, 0), root.offsetHeight);
      for (const el of layers) {
        const speed = Number(phone.matches ? el.dataset.speedPhone : el.dataset.speed);
        el.style.transform = reduce.matches ? "" : `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      }
      root.toggleAttribute("data-paused", window.scrollY > root.offsetHeight); // awan berhenti saat hero tidak terlihat
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(draw); };

    draw();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    reduce.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reduce.removeEventListener("change", request);
    };
  }, []);

  return <div ref={ref} className="hero-stage">{children}</div>;
}
