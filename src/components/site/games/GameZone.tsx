"use client";

import { useState } from "react";
import clsx from "clsx";
import { Bug, CloudSun, Footprints } from "lucide-react";
import { useTabKeys } from "@/lib/useTabKeys";
import { BugSmasher } from "./BugSmasher";
import { DevRunner } from "./DevRunner";
import { CloudJump } from "./CloudJump";

const games = [
  { key: "smash", label: "Bug Smasher", desc: "Pukul bug secepatnya, jangan sampai kena fitur.", icon: Bug },
  { key: "run", label: "Dev Runner", desc: "Lompati bug dan kumpulkan kopi sejauh mungkin.", icon: Footprints },
  { key: "cloud", label: "Cloud Jump", desc: "Naik setinggi mungkin dari sore sampai malam.", icon: CloudSun },
] as const;

/** Pilih kaset di samping, mainkan di layar besar. */
export default function GameZone() {
  const [tab, setTab] = useState<string>("smash");
  const { onKeyDown, register } = useTabKeys(games.map((g) => g.key), tab, setTab);
  return (
    <div className="grid gap-5 lg:grid-cols-[19rem_1fr] lg:gap-8">
      <div role="tablist" aria-label="Pilih game" onKeyDown={onKeyDown} className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-1 lg:content-start lg:gap-5">
        {games.map(({ key, label, desc, icon: Icon }) => (
          <button key={key} ref={register(key)} type="button" role="tab" id={`game-${key}`} aria-controls="game-panel" aria-selected={tab === key} tabIndex={tab === key ? 0 : -1} onClick={() => setTab(key)}
            className={clsx("cassette max-sm:!p-3", tab === key && "is-in")}>
            <Icon size={30} strokeWidth={1.75} aria-hidden />
            <span className="mt-auto font-display text-[clamp(.8rem,4.2vw,1.25rem)] font-bold leading-none tracking-tight sm:text-3xl">{label}</span>
            <span className="mt-2 hidden text-sm opacity-80 sm:block">{desc}</span>
          </button>
        ))}
      </div>
      <div key={tab} role="tabpanel" id="game-panel" aria-labelledby={`game-${tab}`} className="grid animate-pop place-items-center rounded-[2rem] border border-white/10 bg-ink-800 p-4 sm:p-8">
        {tab === "smash" ? <BugSmasher /> : tab === "run" ? <DevRunner /> : <CloudJump />}
      </div>
    </div>
  );
}
