import { useRef } from "react";

/** Navigasi tombol panah untuk kelompok tab: pindah pilihan sekaligus fokus. */
export function useTabKeys(keys: string[], active: string, onSelect: (key: string) => void) {
  const els = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = keys[(keys.indexOf(active) + step + keys.length) % keys.length];
    onSelect(next);
    els.current[next]?.focus();
  };
  const register = (key: string) => (el: HTMLButtonElement | null) => { els.current[key] = el; };
  return { onKeyDown, register };
}
