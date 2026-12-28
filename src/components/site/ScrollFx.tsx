"use client";

import { useEffect } from "react";

/**
 * Mengisi variabel CSS --p (0 → 1) pada setiap [data-scroll] sesuai posisinya di layar:
 * 0 saat tepi atas masuk dari bawah, 1 saat tepi bawah mendekati tengah layar.
 */
export function ScrollFx() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]"));
    let raf = 0;
    const draw = () => {
      raf = 0;
      const vh = window.innerHeight;
      const boxes = els.map((el) => el.getBoundingClientRect());
      els.forEach((el, i) => {
        const { top, height } = boxes[i];
        const p = reduce.matches ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - top) / (height + vh * 0.3)));
        el.style.setProperty("--p", p.toFixed(3));
      });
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
  return null;
}
