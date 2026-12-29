import "server-only";
import type { Certificate, Education, Experience, Profile, Project, Skill } from "@prisma/client";
import type { Lang } from "./i18n";
import { dateEn, degreeEn, jobTypeEn } from "./terms";
import { splitRoles } from "./text";
import { translateMany } from "./translate";

type Tr = (s: string) => string;
const maybe = (t: Tr, s: string | null) => (s ? t(s) : s);
// terjemahkan isi tiap baris, tanda poin di depannya dibiarkan
const byLine = (t: Tr, s: string) => s.split(/\r?\n/).map((l) => l.replace(/^(\s*(?:[-•*]\s*)?)(.+?)\s*$/, (_, dash, text) => dash + t(text))).join("\n");
const byParagraph = (t: Tr, s: string) => s.split(/\r?\n\s*\r?\n/).map((p) => t(p)).join("\n\n");

/** Kumpulkan semua teks lebih dulu, terjemahkan sekaligus (tersimpan di tabel Translation), lalu susun ulang. */
async function translated<T>(build: (t: Tr) => T): Promise<T> {
  const wanted: string[] = [];
  build((s) => { if (/[a-z]/i.test(s)) wanted.push(s); return s; });
  const map = await translateMany(wanted, "en");
  return build((s) => map.get(s.trim())?.text ?? s);
}

const profileEn = (t: Tr, p: Profile): Profile => ({ ...p, headline: splitRoles(p.headline).map(t).join(" | "), tagline: maybe(t, p.tagline) ?? "", bio: byParagraph(t, p.bio) });
const projectEn = (t: Tr, p: Project): Project => ({
  ...p, title: t(p.title), summary: maybe(t, p.summary) ?? "", content: byParagraph(t, p.content), role: maybe(t, p.role), category: maybe(t, p.category), responsibilities: byLine(t, p.responsibilities),
});

type Portfolio = { profile: Profile; projects: Project[]; experiences: Experience[]; education: Education[]; skills: Skill[]; certificates: Certificate[] };

/** Data halaman depan dalam bahasa yang diminta. Nama orang, perusahaan, sekolah, dan teknologi tidak diterjemahkan. */
export async function localizePortfolio(lang: Lang, d: Portfolio): Promise<Portfolio> {
  if (lang === "id") return d;
  return translated((t) => ({
    profile: profileEn(t, d.profile),
    projects: d.projects.map((p) => projectEn(t, p)),
    experiences: d.experiences.map((e) => ({ ...e, role: t(e.role), type: e.type && jobTypeEn(e.type), startDate: dateEn(e.startDate), endDate: e.endDate && dateEn(e.endDate), description: byLine(t, e.description) })),
    education: d.education.map((e) => ({ ...e, degree: degreeEn(e.degree) ?? t(e.degree), field: maybe(t, e.field), startDate: dateEn(e.startDate), endDate: e.endDate && dateEn(e.endDate), description: byLine(t, e.description) })),
    skills: d.skills.map((s) => ({ ...s, category: t(s.category) })),
    // `type` dipakai untuk mengelompokkan, jadi tetap seperti di database
    certificates: d.certificates.map((c) => ({ ...c, title: t(c.title), role: maybe(t, c.role), date: c.date && dateEn(c.date), description: byLine(t, c.description) })),
  }));
}
export async function localizeProfile(lang: Lang, p: Profile) {
  return lang === "id" ? p : translated((t) => profileEn(t, p));
}
export async function localizeProjects(lang: Lang, list: Project[]) {
  return lang === "id" ? list : translated((t) => list.map((p) => projectEn(t, p)));
}
