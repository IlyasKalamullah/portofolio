import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ListChecks, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getProfile } from "@/lib/data";
import { alternates, dict, localPath, shareImage, type Lang } from "@/lib/i18n";
import { localizeProjects } from "@/lib/localize";
import { LangProvider, LangSwitch } from "@/components/site/Lang";
import { GithubIcon } from "@/components/site/Icons";
import { Footer } from "@/components/site/Footer";

async function getProject(slug: string) {
  return prisma.project.findFirst({ where: { slug, published: true } });
}

export async function projectMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const found = await getProject(slug);
  if (!found) return {};
  const [p] = await localizeProjects(lang, [found]);
  return { title: p.title, description: p.summary, alternates: alternates(lang, `/projects/${slug}`), openGraph: { title: p.title, description: p.summary, url: localPath(lang, `/projects/${slug}`), images: [p.imageUrl || shareImage(lang)] } };
}

export async function ProjectPage({ lang, slug }: { lang: Lang; slug: string }) {
  const t = dict[lang].projects;
  const [found, profile] = await Promise.all([getProject(slug), getProfile()]);
  if (!found) notFound();
  const others = await prisma.project.findMany({
    where: { published: true, NOT: { id: found.id } },
    orderBy: [{ featured: "desc" }, { order: "asc" }],
    take: 2,
  });
  const [project, ...rest] = await localizeProjects(lang, [found, ...others]);
  const responsibilities = project.responsibilities.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

  return (
    <LangProvider lang={lang} className="grain dusk">
      <main className="mx-auto max-w-4xl px-5 pb-24 pt-10">
        <div className="flex items-center justify-between gap-4">
        <Link href={`${localPath(lang, "/")}#projects`} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-400 transition hover:border-white/30 hover:text-white">
          <ArrowLeft size={16} /> {t.back}
        </Link>
        <LangSwitch />
        </div>

        <header className="mt-10">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-accent">
            {project.category && <span>{project.category}</span>}
            {project.year && <span className="text-zinc-500">· {project.year}</span>}
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">{project.title}</h1>
          {project.summary && <p className="mt-5 text-lg text-zinc-400">{project.summary}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-black hover:bg-accent-soft">
                {t.visit} <ArrowUpRight size={16} />
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold hover:bg-white/5">
                <GithubIcon size={16} /> {t.code}
              </a>
            )}
          </div>
        </header>

        {project.imageUrl && (
          <div className="mt-10 overflow-hidden rounded-3xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy" decoding="async" src={project.imageUrl} alt={project.title} className="w-full object-cover" />
          </div>
        )}

        <div className="mt-12 grid gap-10 md:grid-cols-[1fr_220px]">
          <div className="space-y-10">
            <article className="space-y-5 leading-relaxed text-zinc-300">
              {(project.content || project.summary).split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">{para}</p>
              ))}
            </article>
            {responsibilities.length > 0 && (
              <section className="card p-6 sm:p-7">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                  <ListChecks size={20} className="text-accent" /> {t.did}
                </h2>
                <ol className="mt-5 space-y-3">
                  {responsibilities.map((r, i) => (
                    <li key={i} className="flex gap-3 text-zinc-300">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 font-mono text-xs font-semibold text-accent">{i + 1}</span>
                      <span className="leading-relaxed">{r}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
          <aside className="space-y-8">
            {project.role && (
              <div>
                <p className="mb-2 text-xs uppercase tracking-widest text-zinc-500">{t.myRole}</p>
                <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
                  <UserRound size={14} /> {project.role}
                </p>
              </div>
            )}
            {project.year && (
              <div>
                <p className="mb-2 text-xs uppercase tracking-widest text-zinc-500">{t.year}</p>
                <p className="text-sm">{project.year}</p>
              </div>
            )}
            {project.tags.length > 0 && (
              <div>
                <p className="mb-3 text-xs uppercase tracking-widest text-zinc-500">{t.tech}</p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((t) => <span key={t} className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs">{t}</span>)}
                </div>
              </div>
            )}
          </aside>
        </div>

        {rest.length > 0 && (
          <section className="mt-20 border-t border-white/5 pt-10">
            <p className="mb-6 text-xs uppercase tracking-widest text-zinc-500">{t.others}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {rest.map((o) => (
                <Link key={o.id} href={localPath(lang, `/projects/${o.slug}`)} className="card card-hover group flex items-center justify-between p-5">
                  <div>
                    <p className="font-display text-lg font-semibold">{o.title}</p>
                    <p className="text-sm text-zinc-500">{o.category}</p>
                  </div>
                  <ArrowUpRight className="text-zinc-500 transition group-hover:rotate-45 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer lang={lang} name={profile.name} />
    </LangProvider>
  );
}
