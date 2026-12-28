"use client";

import { useId } from "react";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { useTabKeys } from "@/lib/useTabKeys";

function MacBar({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="mac-bar">
      <span className="flex gap-2" aria-hidden><i className="bg-[#ff5f57]" /><i className="bg-[#febc2e]" /><i className="bg-[#28c840]" /></span>
      <p className="truncate text-center text-sm font-medium text-zinc-300">{title}{detail && <span className="hidden text-zinc-500 sm:inline"> — {detail}</span>}</p>
    </div>
  );
}

/** Kerangka jendela bergaya macOS. */
export function MacWindow({ title, detail, className, children }: { title: string; detail?: string; className?: string; children: React.ReactNode }) {
  return <div className={clsx("mac-window", className)}><MacBar title={title} detail={detail} />{children}</div>;
}

type NavItem = { key: string; label: string; icon: LucideIcon };

/** Jendela dengan menu samping (di HP: menu di atas). Isi panel berganti sesuai menu yang dipilih. */
export function TabbedWindow({ title, label, items, active, onSelect, bodyClass, aside, children }: {
  title: string; label: string; items: NavItem[]; active: string; onSelect: (key: string) => void;
  bodyClass?: string; aside?: React.ReactNode; children: React.ReactNode;
}) {
  const id = useId();
  const { onKeyDown, register } = useTabKeys(items.map((m) => m.key), active, onSelect);
  return (
    <MacWindow title={title} detail={items.find((m) => m.key === active)?.label}>
      <div className={clsx("mac-body", bodyClass)}>
        <div role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKeyDown} className="mac-side">
          {items.map(({ key, label: text, icon: Icon }) => (
            <button key={key} ref={register(key)} type="button" role="tab" data-tab={key} id={`${id}-${key}`} aria-controls={`${id}-panel`} aria-selected={active === key} tabIndex={active === key ? 0 : -1}
              onClick={() => onSelect(key)} className={clsx("mac-item", active === key && "is-active")}>
              <Icon size={17} className={active === key ? "text-accent" : "text-zinc-500"} /> {text}
            </button>
          ))}
        </div>
        <div key={active} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${active}`} className="mac-main">{children}</div>
        {aside}
      </div>
    </MacWindow>
  );
}
