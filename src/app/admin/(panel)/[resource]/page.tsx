import Link from "next/link";
import clsx from "clsx";
import { notFound } from "next/navigation";
import { Check, FileText, ImageOff, Plus, Star, Trash2 } from "lucide-react";
import { isPdf } from "@/lib/file";
import { prisma } from "@/lib/prisma";
import { getResource } from "@/lib/resources";
import { deleteItem, reorderItems } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FilterList, type Layout } from "@/components/admin/FilterList";
import { btnIcon, btnPrimary, panel } from "@/components/admin/ui";
import { SkillLogo } from "@/components/site/SkillLogo";
import { skillIcon } from "@/components/site/skillIcons";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = Record<string, any>;

function Cover({ url, className }: { url: string | null; className: string }) {
  return (
    <span className={clsx("grid shrink-0 place-items-center overflow-hidden bg-ink-700 text-zinc-500", className)}>
      {isPdf(url) ? <FileText size={28} aria-hidden /> : url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" decoding="async" src={url} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
      ) : <ImageOff size={24} aria-hidden />}
    </span>
  );
}

const card = clsx(panel, "group relative h-full overflow-hidden transition hover:ring-2 hover:ring-accent");

export default async function ResourceList({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { resource } = await params;
  const { saved } = await searchParams;
  const res = getResource(resource);
  if (!res) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items: Item[] = await (prisma as any)[res.model].findMany({ orderBy: [{ order: "asc" }, { id: "desc" }] });
  const layout: Layout = res.model === "skill" ? "tiles" : res.model === "project" || res.model === "certificate" ? "gallery" : "list";
  const groupField = res.model === "skill" ? "category" : res.badgeField;

  return (
    <>
      <PageHeader title={res.label} desc={items.length ? res.sortable ? `${items.length} data.${items.length > 1 ? " Geser pegangan di kiri kartu untuk mengubah urutannya di website dan CV." : ""}` : `${items.length} data, diurutkan dari angka urutan terkecil.` : undefined}>
        <Link href={`/admin/${res.key}/new`} className={btnPrimary}><Plus size={18} /> Tambah {res.singular.toLowerCase()}</Link>
      </PageHeader>

      {saved && <p role="status" className="mb-6 flex items-center gap-2 text-accent"><Check size={18} aria-hidden /> Data berhasil disimpan.</p>}

      {items.length === 0 ? (
        <p className="text-zinc-400">Belum ada data. Pilih “Tambah {res.singular.toLowerCase()}” untuk mengisi yang pertama.</p>
      ) : (
        <FilterList layout={layout} label={res.label} reorder={res.sortable && items.length > 1 ? reorderItems.bind(null, res.key) : undefined} items={items.map((item) => {
          const title = item[res.titleField] as string;
          const period = item.startDate ? [item.startDate, item.current ? "Sekarang" : item.endDate].filter(Boolean).join(" sampai ") : item.date ?? item.year;
          const detail = [groupField === res.subtitleField ? null : res.subtitleField && item[res.subtitleField], item.field, period].filter(Boolean).join(", ");
          const link = <Link href={`/admin/${res.key}/${item.id}`} className="line-clamp-2 min-w-0 break-words font-display text-lg font-bold leading-snug tracking-tight after:absolute after:inset-0">{title}</Link>;
          const remove = <ConfirmButton action={deleteItem.bind(null, res.key, item.id)} confirmTitle={`Hapus ${title}?`} className={clsx(btnIcon, "relative z-10 -mr-2 -mt-1 hover:!text-red-500")} title={`Hapus ${title}`}><Trash2 size={17} /></ConfirmButton>;
          return {
            id: item.id,
            label: title,
            group: groupField ? item[groupField] || "Lainnya" : undefined,
            text: [title, detail, groupField && item[groupField]].filter(Boolean).join(" "),
            row: layout === "tiles" ? (
              <div className={clsx(card, "p-4")}>
                <div className="flex items-start justify-between">
                  <SkillLogo logo={{ ...skillIcon(item.name), name: item.name, iconUrl: item.iconUrl }} className="h-9 w-9" />
                  {remove}
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-2">
                  {link}
                  <span className="font-display text-lg font-bold tabular-nums text-accent">{item.level}%</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent" style={{ width: `${item.level}%` }} /></div>
              </div>
            ) : layout === "gallery" ? (
              <div className={clsx(card, "flex flex-col")}>
                <Cover url={item[res.imageField!]} className="aspect-[16/10] w-full" />
                {item.featured && <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-semibold text-black"><Star size={13} className="fill-current" aria-hidden /> Unggulan</span>}
                <div className="flex flex-1 items-start gap-2 p-5">
                  <div className="min-w-0 flex-1">
                    {link}
                    {detail && <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{detail}</p>}
                    {item.published === false && <p className="mt-2 text-sm text-accent">Tidak dipublikasikan</p>}
                  </div>
                  {remove}
                </div>
              </div>
            ) : (
              <div className={clsx(card, "flex items-center gap-4 p-4 sm:gap-6 sm:px-6", res.sortable && items.length > 1 && "!pl-12 sm:!pl-14")}>
                <span className="w-14 shrink-0 font-display text-2xl font-bold tabular-nums tracking-tight text-accent sm:w-20 sm:text-4xl">{/\d{4}/.exec(item.startDate)?.[0] ?? ""}</span>
                <div className="min-w-0 flex-1">
                  {link}
                  {detail && <p className="mt-0.5 line-clamp-2 text-sm text-zinc-500">{detail}</p>}
                </div>
                {remove}
              </div>
            ),
          };
        })} />
      )}
    </>
  );
}
