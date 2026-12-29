"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { SortableList, type ReorderAction } from "./SortableList";
import { inputCls } from "./ui";

export type FilterItem = { id: number; label: string; text: string; group?: string; row: React.ReactNode };
export type Layout = "list" | "gallery" | "tiles";

const layouts: Record<Layout, string> = {
  list: "space-y-3",
  gallery: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4",
  tiles: "grid gap-3 min-[380px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 min-[1800px]:grid-cols-5",
};

/** Daftar data; kotak pencarian muncul bila datanya sudah banyak. `reorder` membuat datanya bisa digeser (kecuali saat mencari). */
export function FilterList({ items, label, layout, reorder }: { items: FilterItem[]; label: string; layout: Layout; reorder?: ReorderAction }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => words.every((w) => i.text.toLowerCase().includes(w)));
  const groups = [...new Set(shown.map((i) => i.group ?? ""))];
  return (
    <>
      {items.length > 7 && (
        <div className="relative mb-6 max-w-md">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cari ${label.toLowerCase()}`} aria-label={`Cari ${label.toLowerCase()}`} className={inputCls} style={{ paddingLeft: "2.75rem" }} />
        </div>
      )}
      <div className="space-y-10">
        {reorder && !words.length ? <div><SortableList items={items} action={reorder} className={layouts[layout]} /></div> : groups.map((g) => (
          <section key={g}>
            {g && <h2 className="mb-4 font-display text-xl font-bold tracking-tight">{g}</h2>}
            <ul className={layouts[layout]}>
              {shown.filter((i) => (i.group ?? "") === g).map((i) => <li key={i.id} className="min-w-0">{i.row}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <p role="status" className="text-zinc-400">{shown.length === 0 && `Tidak ada yang cocok dengan “${q}”.`}</p>
    </>
  );
}
