"use client";

import { useCallback, useRef, useState } from "react";
import clsx from "clsx";
import { Bug, CloudSun, Footprints } from "lucide-react";
import { useTabKeys } from "@/lib/useTabKeys";
import { useT } from "../Lang";
import { BugSmasher } from "./BugSmasher";
import { DevRunner } from "./DevRunner";
import { CloudJump } from "./CloudJump";
import { Leaderboard, startRun, type Finished } from "./Leaderboard";
import type { GameKey } from "@/lib/scoreRules";

const games = [
  { key: "smash", label: "Bug Smasher", icon: Bug },
  { key: "run", label: "Dev Runner", icon: Footprints },
  { key: "cloud", label: "Cloud Jump", icon: CloudSun },
] as const;

/** Pilih kaset di atas, mainkan di kiri, papan skor di kanan (di bawah game pada layar kecil). */
export default function GameZone() {
  const t = useT().games;
  const [tab, setTab] = useState<GameKey>("smash");
  const [finished, setFinished] = useState<Finished | null>(null);
  const token = useRef<Finished["token"]>(null);
  const onStart = useCallback(() => { setFinished(null); token.current = startRun(tab); }, [tab]);
  const onEnd = useCallback((score: number) => setFinished({ score, token: token.current }), []);
  const pick = (key: string) => { setFinished(null); setTab(key as GameKey); };
  const { onKeyDown, register } = useTabKeys(games.map((g) => g.key), tab, pick);
  return (
    <div className="grid gap-5 lg:gap-6">
      <div role="tablist" aria-label={t.pick} onKeyDown={onKeyDown} className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-5">
        {games.map(({ key, label, icon: Icon }) => (
          <button key={key} ref={register(key)} type="button" role="tab" id={`game-${key}`} aria-controls="game-panel" aria-selected={tab === key} tabIndex={tab === key ? 0 : -1} onClick={() => { if (key !== tab) pick(key); }}
            className={clsx("cassette max-sm:!p-3", tab === key && "is-in")}>
            <Icon size={30} strokeWidth={1.75} aria-hidden />
            <span className="mt-auto font-display text-[clamp(.8rem,4.2vw,1.25rem)] font-bold leading-none tracking-tight sm:text-3xl">{label}</span>
            <span className="mt-2 hidden text-sm opacity-80 sm:block">{t[key].desc}</span>
          </button>
        ))}
      </div>
      <div key={tab} role="tabpanel" id="game-panel" aria-labelledby={`game-${tab}`} className="grid min-w-0 animate-pop gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid min-w-0 content-start justify-items-center rounded-[2rem] border border-white/10 bg-ink-800 p-4 sm:p-8">
          {tab === "smash" ? <BugSmasher onStart={onStart} onEnd={onEnd} /> : tab === "run" ? <DevRunner onStart={onStart} onEnd={onEnd} /> : <CloudJump onStart={onStart} onEnd={onEnd} />}
        </div>
        <Leaderboard game={tab} finished={finished} />
      </div>
    </div>
  );
}
