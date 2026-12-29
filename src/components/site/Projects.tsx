"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from "lucide-react";
import clsx from "clsx";
import { localPath } from "@/lib/i18n";
import { useLang, useT } from "./Lang";
import { GithubIcon } from "./Icons";
import { FilterPills } from "./FilterPills";
import { SkillLogo, type SkillLogoData } from "./SkillLogo";

export type ProjectCard = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  category: string | null;
  tags: string[];
  logos: SkillLogoData[];
  liveUrl: string | null;
  repoUrl: string | null;
  year: string | null;
  featured: boolean;
  role?: string | null;
};

const ALL = "all";

export function ProjectsCarousel({ projects }: { projects: ProjectCard[] }) {
  const { projects: t, all } = useT();
  const categories = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean) as string[]))], [projects]);
  const [category, setCategory] = useState(ALL);
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const list = category === ALL ? projects : projects.filter((p) => p.category === category);

  // --s tiap slide: 0 saat tepat di tengah, 1 / -1 saat satu layar di kanan / kiri (memutar perangkat dan memudarkan teks)
  const draw = useCallback(() => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const pos = el.scrollLeft / el.clientWidth;
    Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--s", Math.max(-1, Math.min(1, i - pos)).toFixed(3)));
    setIndex(Math.round(pos));
  }, []);

  useEffect(() => {
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [draw, category]);

  // nama proyek yang aktif selalu terlihat di deretan bawah
  useEffect(() => {
    const row = nav.current;
    const b = row?.children[index] as HTMLElement | undefined;
    if (row && b) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2 });
  }, [index, category]);

  const go = (i: number) => { const el = track.current; el?.scrollTo({ left: i * el.clientWidth }); };
  const pick = (c: string) => { setCategory(c); track.current?.scrollTo({ left: 0, behavior: "instant" }); };

  if (projects.length === 0) return <p className="mx-auto max-w-6xl px-5 text-zinc-500">{t.empty}</p>;

  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-white/15 text-zinc-100 transition hover:border-accent hover:bg-accent hover:text-black disabled:pointer-events-none disabled:opacity-30";
  return (
    <>
      <div className="reveal mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5">
        {categories.length > 2 ? <FilterPills items={categories.map((c) => ({ key: c, label: c === ALL ? all : c }))} active={category} onSelect={pick} /> : <span />}
        <div className={clsx("hidden gap-2 sm:flex", list.length < 2 && "invisible")}>
          <button type="button" onClick={() => go(index - 1)} disabled={index <= 0} aria-label={t.prev} className={arrow}><ArrowLeft size={20} /></button>
          <button type="button" onClick={() => go(index + 1)} disabled={index >= list.length - 1} aria-label={t.next} className={arrow}><ArrowRight size={20} /></button>
        </div>
      </div>
      <div className="reveal">
        <ul ref={track} onScroll={draw} aria-label={t.list} className="stage no-scrollbar">
          {list.map((p, i) => <li key={p.id} className="stage-slide group" inert={i !== index}><Slide p={p} /></li>)}
        </ul>
      </div>
      {list.length > 1 && (
        <div className="mx-auto max-w-6xl px-5">
          <div ref={nav} className="stage-nav no-scrollbar">
            {list.map((p, i) => <button key={p.id} type="button" onClick={() => go(i)} aria-current={i === index ? "true" : undefined}>{p.title}</button>)}
          </div>
        </div>
      )}
    </>
  );
}

function Slide({ p }: { p: ProjectCard }) {
  const t = useT().projects;
  const href = localPath(useLang(), `/projects/${p.slug}`);
  return (
    <article className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-6 px-5 lg:grid-cols-[5fr_6fr]">
      <Link href={href} tabIndex={-1} aria-hidden className="lg:order-2"><Device p={p} /></Link>
      <div className="stage-text">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-500">
          {[p.category, p.year].filter(Boolean).join(" · ")}
          {p.featured && <span className="inline-flex items-center gap-1.5 text-accent"><Star size={14} className="fill-current" /> {t.featured}</span>}
        </p>
        <h3 className="mt-3 text-balance font-display text-4xl font-bold leading-[1.02] tracking-[-.035em] text-zinc-100 sm:text-6xl">{p.title.replace(/ ([-–]) /g, "\u00a0$1 ")}</h3>
        {p.summary && <p className="mt-5 max-w-lg leading-relaxed text-zinc-400 sm:text-lg">{p.summary}</p>}
        {p.role && <p className="mt-3 text-sm text-accent">{t.role}: {p.role}</p>}
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-zinc-300">
          {p.logos.map((l) => <li key={l.name} className="inline-flex items-center gap-2"><SkillLogo logo={l} className="h-4 w-4 text-zinc-500" /> {l.name}</li>)}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link href={href} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-black transition hover:bg-accent-soft">{t.view} <ArrowUpRight size={17} /></Link>
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">{t.demo} <ArrowUpRight size={14} /></a>}
          {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white"><GithubIcon size={14} /> {t.source}</a>}
        </div>
      </div>
    </article>
  );
}

/** Perangkat 3D sesuai jenis proyek: HP untuk aplikasi mobile, kanvas desain untuk UI/UX, laptop untuk lainnya. */
function Device({ p }: { p: ProjectCard }) {
  const kind = /mobile|android|ios/i.test(p.category ?? "") ? "phone" : /ui|ux|desain|design/i.test(p.category ?? "") ? "canvas" : "laptop";
  return (
    <div className="device-area" style={{ "--brand": p.logos[0]?.color ?? "#f4a44e" } as React.CSSProperties}>
      <div className={`device device-${kind}`}>
        <div className="device-screen">
          {p.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img loading="lazy" decoding="async" src={p.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
          ) : (
            <Cover logos={p.logos} title={p.title} />
          )}
        </div>
        {kind === "laptop" && <div className="device-base" />}
        {kind === "canvas" && <><i /><i /><i /><i /></>}
      </div>
    </div>
  );
}

/** Sampul pengganti saat proyek belum punya gambar: kartu logo teknologi yang mengipas saat disorot. */
function Cover({ logos, title }: { logos: SkillLogoData[]; title: string }) {
  const shown = logos.slice(0, 3);
  return (
    <div className="cover" style={{ "--brand": shown[0]?.color ?? "#f4a44e" } as React.CSSProperties} aria-hidden>
      {shown.length ? shown.map((l, i) => (
        <span key={l.name} className="cover-tile" style={{ "--brand": l.color, "--o": i - (shown.length - 1) / 2 } as React.CSSProperties}>
          <SkillLogo logo={l} className="skill-logo h-12 w-12" />
        </span>
      )) : <span className="px-6 text-center font-display text-3xl font-bold text-zinc-600">{title}</span>}
    </div>
  );
}
