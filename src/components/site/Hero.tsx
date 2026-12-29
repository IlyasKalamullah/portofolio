import { ArrowUpRight, MapPin } from "lucide-react";
import type { Profile } from "@prisma/client";
import { Socials } from "./Socials";
import { CvButton } from "./CvButton";
import { HeroParallax } from "./HeroParallax";
import { Typewriter } from "./Typewriter";
import { Birds } from "./Ornaments";
import { Magnetic } from "./Magnetic";
import { SceneImage } from "./SceneImage";
import { dict, type Lang } from "@/lib/i18n";
import { splitRoles } from "@/lib/text";

/**
 * Satu lapisan adegan. `speed` = bagian dari jarak scroll yang "ditahan":
 * 1 = diam di layar, 0 = ikut halaman, negatif = lebih cepat dari halaman.
 */
function Layer({ name, speed, phone, first }: { name: string; speed: number; phone: number; first?: boolean }) {
  return (
    <div className="hero-layer" data-speed={speed} data-speed-phone={phone} aria-hidden>
      <SceneImage name={name} first={first} />
    </div>
  );
}

export function Hero({ lang, profile }: { lang: Lang; profile: Profile }) {
  const t = dict[lang].hero;
  const [first, ...rest] = profile.name.split(" ");
  const roles = splitRoles(profile.headline);
  // urutan intro: "Halo" → nama (huruf per huruf) → status → headline → tagline → tombol
  const nameEnd = 250 + first.length * 45 + 250;
  const seq = (n: number) => ({ "--d": `${nameEnd + n * 120}ms` }) as React.CSSProperties;

  return (
    <section id="top" className="hero-scene always-dark">
      <HeroParallax>
        <Layer name="sky" speed={0.92} phone={0.8} first />
        <div className="hero-layer" data-speed={0.82} data-speed-phone={0.8} aria-hidden><div className="hero-clouds hero-clouds-far" /></div>
        <div className="hero-layer" data-speed={0.74} data-speed-phone={0.8} aria-hidden><div className="hero-clouds hero-clouds-near" /></div>
        <div className="hero-layer" data-speed={0.7} data-speed-phone={0.7} aria-hidden><Birds /></div>
        <div className="hero-shade-title" aria-hidden />

        {/* Judul berada di antara awan dan bukit */}
        <div className="hero-layer" data-speed={0.6} data-speed-phone={0.45}>
          <div className="hero-title">
            <p className="intro mb-1 font-mono text-xs text-[#f3e6cf]/80 sm:text-sm">{t.hello} <span className="inline-block origin-[70%_70%] animate-[wave_2.2s_ease-in-out_1s_2]">👋</span></p>
            <h1 className="font-display font-bold tracking-tight text-[#f7ead2]" aria-label={profile.name}>
              <span className="rise-line hero-first" style={{ "--n": Math.max(first.length, 5) } as React.CSSProperties} aria-hidden>
                {Array.from(first).map((ch, i) => (
                  <span key={i} className="rise" style={{ "--d": `${250 + i * 45}ms` } as React.CSSProperties}>{ch}</span>
                ))}
              </span>
              {rest.length > 0 && (
                <span className="rise-line hero-rest" aria-hidden>
                  <span className="rise" style={{ "--d": `${nameEnd - 150}ms` } as React.CSSProperties}>{rest.join(" ")}</span>
                </span>
              )}
            </h1>
          </div>
        </div>

        <Layer name="hill" speed={0.16} phone={0.1} first />
        <Layer name="front" speed={-0.08} phone={0} />
        <div className="hero-shade-text" aria-hidden />
      </HeroParallax>

      {/* Teks dan tombol selalu di atas semua gambar */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-4 px-5 pb-5 sm:px-8 sm:pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:px-12 [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:items-end [@media(max-height:520px)]:justify-between">
        <div className="max-w-md">
          <div className="intro flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-300" style={seq(0)}>
            {profile.available && (
              <span className="inline-flex items-center gap-2 font-medium text-accent">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                {t.available}
              </span>
            )}
            {profile.location && <span className="inline-flex items-center gap-1.5"><MapPin size={13} /> {profile.location}</span>}
          </div>
          <p className="intro mt-2 flex min-h-[1.5em] items-center font-display text-lg font-medium text-white sm:text-xl" style={seq(1)}>
            <Typewriter words={roles} />
          </p>
          {profile.tagline && <p className="intro mt-1 text-sm leading-relaxed text-zinc-200 sm:text-base" style={seq(2)}>{profile.tagline}</p>}
        </div>

        <div className="intro relative flex flex-wrap lg:shrink-0 items-center gap-x-3 gap-y-3" style={seq(3)}>
          <Magnetic>
            <a href="#projects" className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition hover:bg-accent-soft hover:shadow-[0_0_30px_-4px_rgb(var(--accent)/.6)]">
              {t.work} <ArrowUpRight size={18} className="transition group-hover:rotate-45" />
            </a>
          </Magnetic>
          <CvButton id={profile.resumeUrl} en={profile.resumeUrlEn} compact />
          <Socials profile={profile} compact />
        </div>
      </div>
    </section>
  );
}
