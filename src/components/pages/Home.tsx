import type { Metadata } from "next";
import { getPortfolio, getProfile } from "@/lib/data";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Marquee } from "@/components/site/Marquee";
import { About } from "@/components/site/About";
import { ProjectsCarousel } from "@/components/site/Projects";
import { Journey } from "@/components/site/Journey";
import { Certificates, Skills } from "@/components/site/Skills";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { SectionTitle } from "@/components/site/SectionTitle";
import { RevealObserver } from "@/components/site/Reveal";
import { GamesSection } from "@/components/site/games/GamesSection";
import { ScrollFx } from "@/components/site/ScrollFx";
import { skillIcon } from "@/components/site/skillIcons";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { LangProvider } from "@/components/site/Lang";
import { alternates, dict, localPath, shareImage, type Lang } from "@/lib/i18n";
import { localizePortfolio, localizeProfile } from "@/lib/localize";
import { primaryRole } from "@/lib/text";

export async function homeMetadata(lang: Lang): Promise<Metadata> {
  const p = await localizeProfile(lang, await getProfile());
  const title = `${p.name} — ${primaryRole(p.headline)}`;
  return {
    title: { absolute: title },
    description: p.tagline || p.bio.slice(0, 160),
    alternates: alternates(lang, "/"),
    openGraph: { title, description: p.tagline, locale: lang === "en" ? "en_US" : "id_ID", type: "website", url: localPath(lang, "/"), siteName: p.name, images: [shareImage(lang)] },
  };
}

export async function Home({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const { profile, projects, experiences, education, skills, certificates } = await localizePortfolio(lang, await getPortfolio());

  return (
    <LangProvider lang={lang} className="grain dusk">
      <ScrollProgress />
      <Navbar name={profile.name} />
      <main>
        <Hero lang={lang} profile={profile} />
        <Marquee label={t.marquee} items={skills} />
        <About lang={lang} profile={profile} skills={skills} />
        <section id="projects" className="scroll-mt-16 overflow-x-clip py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5">
            <SectionTitle title={t.projects.title} desc={t.projects.desc} className="mb-10 sm:mb-12" />
          </div>
          <ProjectsCarousel
            projects={projects.map((p) => ({
              id: p.id, slug: p.slug, title: p.title, summary: p.summary, imageUrl: p.imageUrl, category: p.category,
              tags: p.tags, logos: p.tags.map((name) => ({ name, ...skillIcon(name) })), liveUrl: p.liveUrl, repoUrl: p.repoUrl, year: p.year, featured: p.featured, role: p.role,
            }))}
          />
        </section>
        <Journey lang={lang} experiences={experiences} education={education} />
        <Skills title={t.skills} skills={skills} />
        <Certificates title={t.certs.title} certificates={certificates} />
        <section id="games" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-24 sm:py-32">
          <SectionTitle title={t.games.title} desc={t.games.desc} />
          <div className="reveal">
            <GamesSection />
          </div>
        </section>
        <Contact lang={lang} profile={profile} />
      </main>
      <Footer lang={lang} name={profile.name} />
      <RevealObserver />
      <ScrollFx />
    </LangProvider>
  );
}
