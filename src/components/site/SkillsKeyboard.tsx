"use client";

import { useState } from "react";
import clsx from "clsx";
import { useT } from "./Lang";
import { FilterPills } from "./FilterPills";
import { SkillLogo, type SkillLogoData } from "./SkillLogo";

type Item = SkillLogoData & { category: string; level: number };

/** Skill sebagai tuts keyboard: sorot atau tekan satu tuts untuk melihat nama dan tingkatnya. */
export function SkillsKeyboard({ skills }: { skills: Item[] }) {
  const { all } = useT();
  const [category, setCategory] = useState("all");
  const [name, setName] = useState(skills[0].name);
  const s = skills.find((x) => x.name === name) ?? skills[0];
  const inCategory = (x: Item) => category === "all" || x.category === category;
  const categories = Array.from(new Set(skills.map((x) => x.category)));

  const pick = (c: string) => {
    setCategory(c);
    const first = skills.find((x) => c === "all" || x.category === c);
    if (first) setName(first.name);
  };

  return (
    <>
      <FilterPills className="reveal" active={category} onSelect={pick}
        items={[{ key: "all", label: all, count: skills.length }, ...categories.map((c) => ({ key: c, label: c, count: skills.filter((x) => x.category === c).length }))]} />
      <div className="mt-10 grid items-center gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
        <div className="reveal" aria-live="polite">
          <div key={s.name} className="intro">
            <p className="text-zinc-500">{s.category}</p>
            <p className="mt-1 break-words font-display lg:whitespace-nowrap text-4xl font-bold tracking-[-.03em] text-zinc-100 sm:text-5xl lg:text-[2.6rem]">{s.name}</p>
          </div>
          <p className="mt-4 font-display text-7xl font-bold leading-none tracking-[-.05em] tabular-nums text-accent sm:text-8xl">{s.level}<span className="text-[.5em]">%</span></p>
          <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${s.level}%` }} /></div>
        </div>
        <div data-scroll className="kb-stage">
          <ul className="kb always-dark">
            {skills.map((x) => (
              <li key={x.name} style={{ "--brand": x.color } as React.CSSProperties}>
                <button type="button" aria-label={`${x.name}, ${x.category}, ${x.level}%`} aria-pressed={x.name === s.name}
                  onPointerEnter={() => inCategory(x) && setName(x.name)} onFocus={() => setName(x.name)} onClick={() => setName(x.name)}
                  className={clsx("kb-key", x.name === s.name && "is-down", !inCategory(x) && "is-off")}>
                  <SkillLogo logo={x} className="kb-logo" />
                  <span className="kb-name">{x.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
