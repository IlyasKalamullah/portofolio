import type { Education, Experience } from "@prisma/client";
import { dict, type Lang } from "@/lib/i18n";
import { SectionTitle } from "./SectionTitle";
import { JourneyTrack } from "./JourneyTrack";

const lines = (text?: string | null) => (text ?? "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
// tahun mulai; bila tanggalnya tidak memuat tahun 4 angka, pakai "Kini" atau tahun selesai
const mark = (start: string, end: string | null, current: boolean, now: string) => start.match(/\d{4}/)?.[0] ?? (current ? now : end?.match(/\d{4}/)?.[0] ?? "");

export function Journey({ lang, experiences, education }: { lang: Lang; experiences: Experience[]; education: Education[] }) {
  const t = dict[lang].journey;
  if (!experiences.length && !education.length) return null;
  return (
    <section id="experience" className="scroll-mt-16 overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionTitle title={t.title} className="mb-8 sm:mb-12" />
      </div>
      <JourneyTrack
        items={[
          ...experiences.map((e) => ({
            key: `e${e.id}`, group: t.work, mark: mark(e.startDate, e.endDate, e.current, t.now), title: e.role, place: e.company, meta: [e.location, e.type].filter(Boolean).join(" · "),
            period: `${e.startDate} – ${e.current ? t.present : e.endDate || "—"}`, current: e.current, points: lines(e.description), logoUrl: e.logoUrl,
          })),
          ...education.map((e) => ({
            key: `d${e.id}`, group: t.study, mark: mark(e.startDate, e.endDate, !e.endDate, t.now), title: e.school, place: [e.degree, e.field].filter(Boolean).join(" · "), meta: "",
            period: `${e.startDate} – ${e.endDate || t.present}`, current: !e.endDate, points: lines(e.description), logoUrl: null,
          })),
        ]}
      />
    </section>
  );
}
