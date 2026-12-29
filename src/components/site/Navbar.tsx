"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Magnetic } from "./Magnetic";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LangSwitch, useT } from "./Lang";

const sections = [
  "about", "projects", "experience", "skills", "games", "contact",
] as const;

/** Menu hitam kecil yang menempel di tengah atas. Selalu gelap, juga di mode terang. */
export function Navbar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const t = useT().nav;
  const links = sections.map((key) => ({ href: `#${key}`, label: t[key] }));
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <header className="always-dark pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center px-4">
      <nav className="pointer-events-auto flex items-center gap-3 rounded-b-3xl bg-[#000] px-3 pb-2 pt-2.5 shadow-2xl shadow-black/40 lg:gap-5 lg:px-4">
        <a href="#top" aria-label={name} title={name} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent md:h-8 md:w-8 font-display text-xs font-bold text-black">{initials}</a>
        <ul className="hidden items-center md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="block rounded-full px-2.5 py-1.5 text-[13px] text-[#e1e0cc]/80 transition hover:text-[#f7ead2] lg:px-3.5">{l.label}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <LangSwitch className="md:!h-8 md:!w-8" />
          <ThemeToggle className="md:!h-8 md:!w-8" />
          <Magnetic className="hidden md:inline-block" strength={0.25}>
            <a href="#contact" className="block whitespace-nowrap rounded-full bg-[#f7ead2] px-4 py-1.5 text-[13px] font-semibold text-black transition hover:bg-accent">{t.cta}</a>
          </Magnetic>
          <button className="grid h-10 w-10 place-items-center md:hidden" onClick={() => setOpen(!open)} aria-label={t.menu} aria-expanded={open}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
      {open && (
        <div className="pointer-events-auto mt-2 w-full max-h-[calc(100svh-5rem)] max-w-sm overflow-y-auto rounded-3xl bg-[#000]/95 p-3 shadow-2xl shadow-black/40 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-[#e1e0cc] hover:bg-white/10">{l.label}</a>
          ))}
        </div>
      )}
    </header>
  );
}
