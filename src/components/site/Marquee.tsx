import type { Skill } from "@prisma/client";
import { skillIcon } from "./skillIcons";
import { SkillLogo } from "./SkillLogo";

type Item = Pick<Skill, "id" | "name" | "category" | "iconUrl">;

/** Deretan kartu skill yang bergeser terus. Berhenti saat disorot; bisa digeser manual jika pengguna memilih gerakan minimal. */
export function Marquee({ items }: { items: Item[] }) {
  if (items.length === 0) return null;
  // satu putaran minimal 12 kartu agar layar lebar selalu terisi
  const loop = Array.from({ length: Math.ceil(12 / items.length) }, () => items).flat();
  return (
    <div className="skill-strip always-dark bg-ink-900" role="region" aria-label="Skill dan tools yang dikuasai">
      <div className="skill-track" style={{ animationDuration: `${loop.length * 4.5}s` }}>
        {[0, 1].map((half) => (
          <ul key={half} className="flex shrink-0" aria-hidden={half === 1 || undefined}>
            {loop.map((s, i) => <SkillCard key={i} skill={s} hidden={i >= items.length} />)}
          </ul>
        ))}
      </div>
    </div>
  );
}

function SkillCard({ skill, hidden }: { skill: Item; hidden: boolean }) {
  const logo = { ...skillIcon(skill.name), name: skill.name, iconUrl: skill.iconUrl };
  return (
    <li className="skill-card" style={{ "--brand": logo.color } as React.CSSProperties} aria-hidden={hidden || undefined}>
      <SkillLogo logo={logo} className="absolute -right-8 -top-8 h-36 w-36 rotate-12 opacity-[.07]" />
      <SkillLogo logo={logo} className="skill-logo h-12 w-12 sm:h-14 sm:w-14" />
      <div className="mt-auto">
        <p className="font-display text-lg font-semibold leading-tight text-[#fff4e2] sm:text-xl">{skill.name}</p>
        <p className="mt-1 text-xs text-zinc-400">{skill.category}</p>
      </div>
    </li>
  );
}
