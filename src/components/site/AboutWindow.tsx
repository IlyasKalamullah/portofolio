"use client";

import { useState } from "react";
import clsx from "clsx";
import { BadgeCheck, Layers, MapPin, Trophy, UserRound } from "lucide-react";
import { CountUp } from "./CountUp";
import { TabbedWindow } from "./MacWindow";
import { SkillLogo, type SkillLogoData } from "./SkillLogo";
import { delay } from "@/lib/motion";

type Props = {
  name: string;
  role: string;
  avatarUrl: string | null;
  bio: string[];
  location: string;
  available: boolean;
  stats: { value: number; label: string }[];
  skills: (SkillLogoData & { category: string })[];
};

const MENU = [
  { key: "profile", label: "Profil", icon: UserRound },
  { key: "stats", label: "Pencapaian", icon: Trophy },
  { key: "stack", label: "Tech stack", icon: Layers },
  { key: "status", label: "Status", icon: BadgeCheck },
] as const;
type Key = (typeof MENU)[number]["key"];

/** Jendela bergaya macOS: menu di kiri, isi di tengah, foto di kanan. */
export function AboutWindow(p: Props) {
  const [active, setActive] = useState<Key>("profile");
  const menu = MENU.filter((m) => m.key !== "stack" || p.skills.length > 0);

  return (
    <TabbedWindow title={p.name} label="Tentang saya" items={[...menu]} active={active} onSelect={(k) => setActive(k as Key)} bodyClass="mac-body-info"
      aside={
        <figure className="mac-info">
          <Photo {...p} className="min-h-0 w-full flex-1 rounded-2xl" />
          <figcaption className="pt-4">
            <p className="font-display text-lg font-semibold text-zinc-100">{p.name}</p>
            <p className="text-sm text-zinc-400">{p.role}</p>
          </figcaption>
        </figure>
      }>
          {active === "profile" && (
            <>
              <Photo {...p} className="intro mb-7 aspect-[4/3] w-full rounded-2xl object-[50%_70%] md:aspect-[3/2] lg:hidden" />
              <p className="intro font-display text-[1.7rem] font-semibold leading-[1.14] tracking-tight text-zinc-100 sm:text-4xl lg:text-[2.7rem]">
                {p.role} yang senang membangun produk digital yang <span className="text-accent">berguna</span> dan <span className="text-accent">indah</span>.
              </p>
              <div className="intro mt-6 max-w-xl space-y-4 leading-relaxed text-zinc-400 lg:text-lg" style={delay(1)}>
                {p.bio.length ? p.bio.map((t, i) => <p key={i}>{t}</p>) : <p>Tulis bio Anda dari admin dashboard.</p>}
              </div>
            </>
          )}

          {active === "stats" && (
            <dl className="divide-y divide-white/10">
              {p.stats.map((s, i) => (
                <div key={s.label} className="intro flex items-baseline justify-between gap-6 py-5 first:pt-0 last:pb-0" style={delay(i)}>
                  <dt className="text-zinc-400 sm:text-lg">{s.label}</dt>
                  <dd className="font-display text-6xl font-bold leading-none tracking-[-.05em] text-zinc-100 sm:text-7xl"><CountUp value={s.value} /><span className="text-accent">+</span></dd>
                </div>
              ))}
            </dl>
          )}

          {active === "stack" && (
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {p.skills.map((s, i) => (
                <li key={s.name} className="intro flex items-center gap-3.5 border-b border-white/10 py-3.5" style={delay(i, 55, 8)}>
                  <SkillLogo logo={s} className="h-6 w-6 shrink-0 text-accent" />
                  <span className="font-medium text-zinc-100">{s.name}</span>
                  <span className="ml-auto text-sm text-zinc-500">{s.category}</span>
                </li>
              ))}
            </ul>
          )}

          {active === "status" && (
            <div className="space-y-8">
              <div className="intro">
                <p className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
                  <span className={clsx("h-3 w-3 shrink-0 rounded-full", p.available ? "bg-[#28c840]" : "bg-zinc-600")} aria-hidden />
                  {p.available ? "Open to work" : "Sedang sibuk"}
                </p>
                <p className="mt-3 text-zinc-400 sm:text-lg">{p.available ? "Siap berkolaborasi di project berikutnya." : "Tetap boleh menyapa!"}</p>
              </div>
              <div className="intro border-t border-white/10 pt-8" style={delay(1)}>
                <p className="text-sm text-zinc-500">Berbasis di</p>
                <p className="mt-2 flex items-center gap-2.5 font-display text-2xl font-semibold text-zinc-100"><MapPin size={22} className="text-accent" /> {p.location}</p>
              </div>
            </div>
          )}
    </TabbedWindow>
  );
}

function Photo({ avatarUrl, name, className }: Pick<Props, "avatarUrl" | "name"> & { className: string }) {
  return avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img loading="lazy" decoding="async" src={avatarUrl} alt={name} className={`${className} object-cover`} />
  ) : (
    <div className={`${className} grid place-items-center bg-white/5 font-display text-4xl font-bold text-zinc-600`} aria-hidden>
      {name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
    </div>
  );
}
