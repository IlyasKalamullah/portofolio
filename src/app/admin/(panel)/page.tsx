import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, ArrowUpRight, Check, ImageOff, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getProfile } from "@/lib/data";
import { isPdf } from "@/lib/file";
import { btnGhost, btnIcon, btnPrimary, panel } from "@/components/admin/ui";
import { Avatar } from "@/components/admin/Avatar";
import { SceneImage } from "@/components/site/SceneImage";
import { SkillLogo } from "@/components/site/SkillLogo";
import { skillIcon } from "@/components/site/skillIcons";

const hasYear = (s: string) => /\d{4}/.test(s);

/** Petak satu jenis data: angka besar, tombol tambah, dan cuplikan isinya. */
function Tile({ href, label, count, className, children }: { href: string; label: string; count: number; className?: string; children: React.ReactNode }) {
  return (
    <section className={clsx(panel, "group relative flex flex-col overflow-hidden p-5 transition hover:ring-2 hover:ring-accent sm:p-6", className)}>
      <div className="flex items-start gap-3">
        <span className="font-display text-5xl font-bold leading-none tracking-[-.05em] text-accent tabular-nums">{count}</span>
        <Link href={href} className="mt-auto flex-1 font-display text-lg font-bold tracking-tight after:absolute after:inset-0">{label}</Link>
        <Link href={`${href}/new`} className={clsx(btnIcon, "relative z-10 -mr-2 -mt-1")} aria-label={`Tambah ${label.toLowerCase()}`} title={`Tambah ${label.toLowerCase()}`}><Plus size={20} /></Link>
      </div>
      <div className="mt-5 flex flex-1 flex-col justify-end">{children}</div>
    </section>
  );
}

export default async function Dashboard() {
  const byOrder = [{ order: "asc" as const }, { id: "desc" as const }];
  const [profile, projects, experience, education, skills, certificates, unread, latest] = await Promise.all([
    getProfile(),
    prisma.project.findMany({ orderBy: byOrder, select: { id: true, title: true, imageUrl: true, published: true } }),
    prisma.experience.findMany({ orderBy: byOrder, select: { id: true, role: true, company: true, startDate: true, description: true } }),
    prisma.education.findMany({ orderBy: byOrder, select: { id: true, school: true } }),
    prisma.skill.findMany({ orderBy: byOrder, select: { id: true, name: true, iconUrl: true } }),
    prisma.certificate.findMany({ orderBy: byOrder, select: { id: true, title: true } }),
    prisma.message.count({ where: { read: false } }),
    prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
  ]);

  // hal yang membuat website terlihat belum lengkap
  const todo = [
    ...([["avatarUrl", "Foto profil"], ["bio", "Teks Tentang saya"], ["email", "Email"], ["resumeUrl", "CV bahasa Indonesia"], ["resumeUrlEn", "CV bahasa Inggris"]] as const)
      .filter(([k]) => !profile[k]).map(([, label]) => ({ text: `${label} belum diisi`, href: label.startsWith("CV") ? "/admin/cv" : "/admin/profile" })),
    ...projects.filter((p) => p.published && !p.imageUrl).map((p) => ({ text: `${p.title} belum punya gambar`, href: `/admin/projects/${p.id}` })),
    ...experience.filter((e) => !hasYear(e.startDate)).map((e) => ({ text: `Tanggal mulai ${e.role} (“${e.startDate}”) belum memuat tahun lengkap`, href: `/admin/experience/${e.id}` })),
    ...experience.filter((e) => !e.description.trim()).map((e) => ({ text: `${e.role} belum punya deskripsi`, href: `/admin/experience/${e.id}` })),
  ];
  const shown = todo.slice(0, 5);
  const sub = "line-clamp-2 text-[.95rem] text-zinc-400";

  return (
    <div className="space-y-4">
      <header className="admin-banner scene-wide always-dark">
        <div className="contact-backdrop" aria-hidden>
          <div className="hero-stage"><SceneImage name="sky" first wide /><div className="hero-clouds hero-clouds-near" /><SceneImage name="hill" wide /></div>
        </div>
        <div className="relative flex min-h-[19rem] flex-col items-start justify-between gap-8 p-6 sm:min-h-[21rem] sm:p-9 min-[1800px]:min-h-[31rem]">
          <div>
            <h1 className="font-display text-6xl font-bold leading-[.9] tracking-[-.055em] text-zinc-100 sm:text-8xl">Halo, {profile.name.split(" ")[0]}</h1>
            <p className="mt-4 text-lg text-zinc-100">{unread ? `Ada ${unread} pesan yang belum dibaca.` : "Tidak ada pesan baru."}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/projects/new" className={btnPrimary}><Plus size={18} /> Tambah proyek</Link>
            <Link href="/" target="_blank" className={clsx(btnGhost, "border-transparent bg-ink-900/80 !text-zinc-100 hover:bg-ink-900")}>Lihat website <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Tile href="/admin/projects" label="Proyek" count={projects.length} className="md:col-span-2">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {projects.slice(0, 3).map((p, i) => (
              <li key={p.id} className={clsx("min-w-0", i === 2 && "max-sm:hidden")}>
                <span className="grid aspect-[16/10] place-items-center overflow-hidden rounded-xl bg-ink-700 text-zinc-500">
                  {p.imageUrl && !isPdf(p.imageUrl) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : <ImageOff size={22} aria-hidden />}
                </span>
                <span className="mt-2 block truncate text-sm text-zinc-300">{p.title}</span>
              </li>
            ))}
          </ul>
          {!projects.length && <p className={sub}>Belum ada proyek.</p>}
        </Tile>

        <section className={clsx(panel, "p-5 sm:p-6 md:col-span-2 xl:col-span-1 xl:row-span-2")}>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold tracking-tight">Pesan terbaru</h2>
            {latest.length > 0 && <Link href="/admin/messages" className="-my-2 py-2 text-sm text-accent hover:underline">Lihat semua</Link>}
          </div>
          {latest.length === 0 ? <p className="text-zinc-400">Belum ada pesan masuk.</p> : (
            <ul className="-mx-3">
              {latest.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages?id=${m.id}`} className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[.07]">
                    <Avatar name={m.name} unread={!m.read} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className={clsx("truncate", !m.read && "font-semibold")}>{m.name}</span>
                        <time className="ml-auto shrink-0 text-sm text-zinc-500">{m.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" })}</time>
                      </span>
                      <span className="line-clamp-1 text-sm text-zinc-500">{m.subject || m.message}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Tile href="/admin/skills" label="Skill" count={skills.length}>
          <ul className="flex flex-wrap gap-2">
            {skills.slice(0, 10).map((s) => (
              <li key={s.id} title={s.name} className="grid h-11 w-11 place-items-center rounded-xl bg-ink-700 text-zinc-200"><SkillLogo logo={{ ...skillIcon(s.name), name: s.name, iconUrl: s.iconUrl }} className="h-5 w-5" /><span className="sr-only">{s.name}</span></li>
            ))}
          </ul>
        </Tile>
        <Tile href="/admin/experience" label="Pengalaman" count={experience.length}>
          {experience[0] ? <><p className="line-clamp-2 font-semibold">{experience[0].role}</p><p className={sub}>{experience[0].company}, sejak {experience[0].startDate}</p></> : <p className={sub}>Belum ada pengalaman.</p>}
        </Tile>
        <Tile href="/admin/education" label="Pendidikan" count={education.length}><p className={sub}>{education.map((e) => e.school).join(", ") || "Belum ada pendidikan."}</p></Tile>
        <Tile href="/admin/certificates" label="Sertifikat" count={certificates.length}><p className={sub}>{certificates.map((c) => c.title).join(", ") || "Belum ada sertifikat."}</p></Tile>

        <section className={clsx(panel, "p-5 sm:p-6 md:col-span-2 xl:col-span-1")}>
          <h2 className="mb-3 font-display text-lg font-bold tracking-tight">Perlu dilengkapi</h2>
          {shown.length ? (
            <ul className="-mx-3">
              {shown.map((t, i) => (
                <li key={i}>
                  <Link href={t.href} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[.95rem] text-zinc-300 transition hover:bg-white/[.07] hover:text-zinc-100">
                    <span className="flex-1">{t.text}</span><ArrowRight size={16} className="shrink-0 text-accent" aria-hidden />
                  </Link>
                </li>
              ))}
              {todo.length > shown.length && <li className="px-3 py-2 text-sm text-zinc-500">dan {todo.length - shown.length} hal lainnya</li>}
            </ul>
          ) : <p className="flex items-center gap-2 text-zinc-400"><Check size={18} className="text-accent" aria-hidden /> Semua data utama sudah lengkap.</p>}
        </section>
      </div>
    </div>
  );
}
