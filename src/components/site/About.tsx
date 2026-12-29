import type { Profile, Skill } from "@prisma/client";
import { SectionTitle } from "./SectionTitle";
import { AboutWindow } from "./AboutWindow";
import { skillIcon } from "./skillIcons";
import { dict, type Lang } from "@/lib/i18n";
import { primaryRole } from "@/lib/text";

export function About({ lang, profile, skills }: { lang: Lang; profile: Profile; skills: Skill[] }) {
  const t = dict[lang].about;
  const topSkills = [...skills].sort((a, b) => b.level - a.level).slice(0, 8);
  return (
    <section id="about" className="scroll-mt-16 overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionTitle title={t.title} />
        {/* jendela rebah lalu menegak mengikuti scroll (--p dari ScrollFx) */}
        <div data-scroll className="mac-stage">
          <AboutWindow
            name={profile.name}
            role={primaryRole(profile.headline)}
            avatarUrl={profile.avatarUrl}
            bio={profile.bio.split(/\n\s*\n/).filter(Boolean)}
            location={profile.location || "Indonesia"}
            available={profile.available}
            stats={[
              { value: profile.yearsExperience, label: t.years },
              { value: profile.projectsDone, label: t.done },
              { value: profile.happyClients, label: t.clients },
            ]}
            skills={topSkills.map((s) => ({ ...skillIcon(s.name), name: s.name, iconUrl: s.iconUrl, category: s.category }))}
          />
        </div>
      </div>
    </section>
  );
}
