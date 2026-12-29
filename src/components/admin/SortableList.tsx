"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import clsx from "clsx";
import { GripVertical } from "lucide-react";

export type SortableItem = { id: number; label: string; row: React.ReactNode };
export type ReorderAction = (ids: number[]) => Promise<{ error?: string }>;

type Drag = { id: number; from: number; to: number; dy: number };

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** Daftar yang urutannya diatur dengan menggeser pegangan (mouse/sentuh) atau tombol panah. Langsung tersimpan. */
export function SortableList({ items, action, className }: { items: SortableItem[]; action: ReorderAction; className?: string }) {
  // urutan baru langsung tampil; kalau gagal disimpan, otomatis kembali ke urutan dari server
  const [order, setOrder] = useOptimistic(items.map((i) => i.id));
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: "" });
  const [drag, setDrag] = useState<Drag | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const byId = new Map(items.map((i) => [i.id, i]));
  const shown = order.flatMap((id) => byId.get(id) ?? []);

  const commit = (from: number, to: number) => {
    if (from === to || to < 0 || to >= shown.length) return;
    const ids = move(shown.map((i) => i.id), from, to);
    const label = shown[from].label;
    setStatus({ text: "" });
    start(async () => {
      setOrder(ids);
      let error: string | undefined;
      try {
        ({ error } = await action(ids));
      } catch {
        error = "Urutan gagal disimpan. Periksa koneksi lalu coba lagi.";
      }
      start(() => setStatus(error ? { text: error, error: true } : { text: `Urutan tersimpan. ${label} sekarang di posisi ${to + 1} dari ${ids.length}.` }));
    });
  };

  const begin = (e: React.PointerEvent<HTMLButtonElement>, from: number) => {
    if (e.button !== 0 || !e.isPrimary || stop.current || !list.current) return;
    const handle = e.currentTarget;
    const pointer = e.pointerId;
    const id = shown[from].id;
    const boxes = Array.from(list.current.children, (c) => {
      const r = c.getBoundingClientRect();
      return { top: r.top + window.scrollY, height: r.height };
    });
    const startY = e.clientY + window.scrollY;
    const self = boxes[from];
    const last = boxes[boxes.length - 1];
    let y = e.clientY;
    let to = from;
    let raf = 0;

    const update = () => {
      // kartu tidak keluar dari daftar
      const dy = Math.max(boxes[0].top - self.top, Math.min(last.top + last.height - self.top - self.height, y + window.scrollY - startY));
      const top = self.top + dy;
      const bottom = top + self.height;
      to = from;
      // bertukar begitu tepi kartu melewati tengah kartu lain
      while (to < boxes.length - 1 && bottom > boxes[to + 1].top + boxes[to + 1].height / 2) to++;
      while (to > 0 && to <= from && top < boxes[to - 1].top + boxes[to - 1].height / 2) to--;
      setDrag({ id, from, to, dy });
    };
    // gulir halaman sendiri saat kartu dibawa ke tepi layar
    const tick = () => {
      const edge = 80;
      const speed = y < edge ? y - edge : y > window.innerHeight - edge ? y - window.innerHeight + edge : 0;
      if (speed) { window.scrollBy({ top: speed / 6, behavior: "instant" }); update(); }
      raf = requestAnimationFrame(tick);
    };
    const onMove = (ev: PointerEvent) => { if (ev.pointerId === pointer) { y = ev.clientY; update(); } };
    const finish = (save: boolean) => {
      stop.current?.();
      setDrag(null);
      if (save) commit(from, to);
    };
    const onUp = (ev: PointerEvent) => { if (ev.pointerId === pointer) finish(true); };
    const onCancel = (ev: PointerEvent) => { if (ev.pointerId === pointer) finish(false); };
    const onKey = (ev: KeyboardEvent) => { if (ev.key === "Escape") finish(false); };

    handle.setPointerCapture(pointer);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    raf = requestAnimationFrame(tick);
    stop.current = () => {
      stop.current = null;
      cancelAnimationFrame(raf);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
    };
    setDrag({ id, from, to, dy: 0 });
  };

  /** Geser kartu lain untuk memberi tempat bagi kartu yang sedang dibawa. */
  const shift = (i: number) => {
    if (!drag) return undefined;
    if (i === drag.from) return `translateY(${drag.dy}px)`;
    const step = `calc(${list.current?.children[drag.from]?.clientHeight ?? 0}px + .75rem)`;
    if (i > drag.from && i <= drag.to) return `translateY(calc(-1 * ${step}))`;
    if (i < drag.from && i >= drag.to) return `translateY(${step})`;
    return undefined;
  };

  return (
    <>
      <ul ref={list} className={clsx(className, drag && "select-none")}>
        {shown.map((item, i) => {
          const held = drag?.id === item.id;
          return (
            <li key={item.id} style={{ transform: shift(i) }}
              className={clsx("relative min-w-0 rounded-2xl", held ? "z-20 shadow-2xl ring-2 ring-accent" : drag && "transition-transform duration-200 motion-reduce:transition-none")}>
              <div>{item.row}</div>
              <button type="button" aria-label={`Pindahkan ${item.label}, posisi ${i + 1} dari ${shown.length}. Geser, atau tekan panah atas dan bawah.`} title="Geser untuk mengubah urutan"
                onPointerDown={(e) => begin(e, i)}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (drag || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
                  e.preventDefault();
                  commit(i, i + (e.key === "ArrowUp" ? -1 : 1));
                }}
                className={clsx("absolute inset-y-0 left-0 z-10 grid w-11 touch-none select-none place-items-center rounded-l-2xl text-zinc-500 transition-colors hover:text-accent focus-visible:text-accent", held ? "cursor-grabbing text-accent" : "cursor-grab")}>
                <GripVertical size={20} aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className={clsx("mt-4 min-h-6 text-sm", status.error && !pending ? "text-red-500" : "text-zinc-400")}>{pending ? "Menyimpan urutan…" : status.text}</p>
    </>
  );
}
