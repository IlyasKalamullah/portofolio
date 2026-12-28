"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, ArrowRight } from "lucide-react";

export type JourneyItem = { key: string; group: string; mark: string; title: string; place: string; meta: string; period: string; current: boolean; points: string[]; logoUrl: string | null };

/** Jalur waktu yang digeser ke samping, dari sekarang ke masa lalu; tingginya tetap berapa pun jumlah riwayat. */
export function JourneyTrack({ items }: { items: JourneyItem[] }) {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, left: 0, from: 0, moved: false });
  // true selama geseran berasal dari tombol: riwayat aktif sudah ditentukan, jangan dihitung ulang dari posisi geser
  const byButton = useRef(false);

  // riwayat berurutan dengan tahun yang sama berbagi satu label tahun
  const years: { mark: string; group: string; from: number; list: JourneyItem[] }[] = [];
  items.forEach((x, i) => {
    const last = years[years.length - 1];
    if (last && last.mark === x.mark && last.group === x.group) last.list.push(x);
    else years.push({ mark: x.mark, group: x.group, from: i, list: [x] });
  });
  const groups = Array.from(new Set(items.map((x) => x.group)));

  /** Jarak geser yang menempatkan tiap riwayat di tengah, dibatasi supaya ujung jalur tidak menyisakan ruang kosong. */
  const stops = useCallback(() => {
    const el = track.current;
    if (!el) return [];
    const middle = (r: DOMRect) => r.left + r.width / 2;
    const zero = middle(el.getBoundingClientRect()) - el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;
    return Array.from(el.querySelectorAll(".way-item"), (c) => Math.max(0, Math.min(max, middle(c.getBoundingClientRect()) - zero)));
  }, []);
  const nearest = useCallback(() => {
    const el = track.current;
    if (!el) return 0;
    const now = el.scrollLeft;
    const all = stops();
    if (now > 0 && now >= el.scrollWidth - el.clientWidth - 2) return all.length - 1;
    return all.reduce((best, s, i) => (Math.abs(s - now) < Math.abs(all[best] - now) ? i : best), 0);
  }, [stops]);
  const go = (i: number) => {
    const to = Math.max(0, Math.min(items.length - 1, i));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    byButton.current = true;
    setActive(to);
    track.current?.scrollTo({ left: stops()[to], behavior: still ? "instant" : "smooth" });
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const queue = () => { raf ||= requestAnimationFrame(() => { raf = 0; if (!byButton.current) setActive(nearest()); }); };
    const byHand = () => { byButton.current = false; };
    el.addEventListener("scroll", queue, { passive: true });
    el.addEventListener("wheel", byHand, { passive: true });
    el.addEventListener("touchmove", byHand, { passive: true });
    return () => { el.removeEventListener("scroll", queue); el.removeEventListener("wheel", byHand); el.removeEventListener("touchmove", byHand); cancelAnimationFrame(raf); };
  }, [nearest]);

  const release = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (!d.moved || !track.current) return;
    // seretan pendek pindah satu langkah, seretan jauh berhenti di riwayat terdekat
    const dx = e.clientX - d.x;
    const card = track.current.querySelector(".way-item")?.clientWidth ?? 0;
    go(Math.abs(dx) < card ? d.from - (Math.abs(dx) > 50 ? Math.sign(dx) : 0) : nearest());
    track.current.classList.remove("is-dragging");
  };

  return (
    <div className="way-box">
      <div ref={track} className="way" role="region" aria-label="Jalur pengalaman dan pendidikan, geser ke samping" tabIndex={0}
        onKeyDown={(e) => {
          const to = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: items.length - 1 }[e.key];
          if (to !== undefined) { e.preventDefault(); go(to); }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          drag.current = { on: true, x: e.clientX, left: e.currentTarget.scrollLeft, from: active, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.on) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) > 6) { d.moved = true; byButton.current = false; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add("is-dragging"); }
          if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
        }}
        onPointerUp={release} onPointerCancel={release}>
        {years.map((y) => (
          <div key={y.from} className="way-year">
            <p className={clsx("way-mark", active >= y.from && active < y.from + y.list.length && "is-active")} aria-hidden>{y.mark || "·"}</p>
            <ol className="way-list">
              {y.list.map((x, n) => {
                const i = y.from + n;
                return (
                  <li key={x.key} className={clsx("way-item", i < active && "is-past", i === active && "is-active")} aria-current={i === active || undefined}
                    onClick={() => { if (!drag.current.moved && i !== active) go(i); }}>
                    <span className="way-dot" aria-hidden />
                    <div className="way-card">
                      <p className="text-sm tabular-nums opacity-80">{x.period}</p>
                      <h3>{x.title}</h3>
                      <div className="mt-3 flex items-center gap-3">
                        {x.logoUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={x.logoUrl} alt="" loading="lazy" draggable={false} className="h-9 w-9 shrink-0 rounded-md bg-[#fff] object-contain" />
                        )}
                        <div>
                          {x.place && <p className="text-lg font-medium leading-snug">{x.place}</p>}
                          {x.meta && <p className="opacity-80">{x.meta}</p>}
                        </div>
                      </div>
                      {x.points.length > 0 && <ul className="mt-5 list-disc space-y-1.5 pl-5">{x.points.map((l, k) => <li key={k}>{l}</li>)}</ul>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5">
        <div className="flex items-center gap-3">
          <button type="button" className="way-arrow" aria-label="Riwayat sebelumnya" aria-disabled={active === 0} onClick={() => go(active - 1)}><ArrowLeft size={18} /></button>
          <button type="button" className="way-arrow" aria-label="Riwayat berikutnya" aria-disabled={active === items.length - 1} onClick={() => go(active + 1)}><ArrowRight size={18} /></button>
          <p className="ml-2 text-sm tabular-nums text-zinc-500" aria-live="polite">{active + 1} dari {items.length}<span className="sr-only">: {items[active].title}</span></p>
        </div>
        {groups.length > 1 && (
          <div className="flex gap-6">
            {groups.map((g) => (
              <button key={g} type="button" className="way-jump" aria-pressed={items[active].group === g} onClick={() => go(items.findIndex((x) => x.group === g))}>{g}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
