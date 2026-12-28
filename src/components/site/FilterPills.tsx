import clsx from "clsx";

export function FilterPills({ items, active, onSelect, className }: { items: { key: string; label: string; count?: number }[]; active: string; onSelect: (key: string) => void; className?: string }) {
  return (
    <div className={clsx("flex flex-wrap gap-2", className)}>
      {items.map((t) => (
        <button key={t.key} type="button" onClick={() => onSelect(t.key)} aria-pressed={active === t.key}
          className={clsx("min-h-10 rounded-full border px-4 text-sm transition",
            active === t.key ? "border-accent bg-accent text-black" : "border-white/10 text-zinc-400 hover:border-white/30 hover:text-white")}>
          {t.label}{t.count !== undefined && <span className="ml-2 text-xs tabular-nums opacity-70">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
