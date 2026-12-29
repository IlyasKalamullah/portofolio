"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowUpRight, Award, Users } from "lucide-react";
import { isPdf } from "@/lib/file";
import { isActivity } from "@/lib/certificates";
import { delay } from "@/lib/motion";
import { useT } from "./Lang";
import { FilterPills } from "./FilterPills";

export type CertCard = {
  id: number;
  type: string;
  title: string;
  issuer: string;
  date: string | null;
  role: string | null;
  description: string;
  credentialUrl: string | null;
  imageUrl: string | null;
};

export function CertificatesSection({ items }: { items: CertCard[] }) {
  const { all, certs: t } = useT();
  const [tab, setTab] = useState("all");
  const activities = items.filter((c) => isActivity(c.type));
  const certs = items.filter((c) => !isActivity(c.type));
  const list = tab === "all" ? items : tab === "activity" ? activities : certs;

  return (
    <>
      {certs.length > 0 && activities.length > 0 && (
        <FilterPills className="reveal mb-8" active={tab} onSelect={setTab}
          items={[{ key: "all", label: all, count: items.length }, { key: "cert", label: t.cert, count: certs.length }, { key: "activity", label: t.activity, count: activities.length }]} />
      )}
      <ul key={tab} className="papers no-scrollbar">
        {list.map((c, i) => <Paper key={c.id} c={c} index={i} />)}
      </ul>
    </>
  );
}

/** Lembar sertifikat di atas meja; kegiatan organisasi memakai kertas oranye. */
function Paper({ c, index }: { c: CertCard; index: number }) {
  const activity = isActivity(c.type);
  // tautan: kredensial jika ada, jika tidak buka berkas sertifikat
  const href = c.credentialUrl || c.imageUrl;
  const points = c.description.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  const Icon = activity ? Users : Award;
  const inner = (
    <>
      <span className="flex items-start justify-between">
        <span className="paper-seal" aria-hidden><Icon size={22} strokeWidth={1.75} /></span>
        {c.date && <span className="text-sm tabular-nums opacity-70">{c.date}</span>}
      </span>
      {c.imageUrl && !isPdf(c.imageUrl) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" decoding="async" src={c.imageUrl} alt="" className="mt-4 h-28 w-full rounded object-cover" />
      )}
      <span className="mt-auto block pt-6">
        <h3 className="text-balance font-display text-[1.35rem] font-bold leading-[1.15] tracking-tight">{c.title}</h3>
        {points.length > 0 && <p className="mt-2 line-clamp-2 text-sm opacity-75">{points.join(" · ")}</p>}
        <span className="mt-3 flex items-end justify-between gap-3 text-sm">
          <span className="opacity-75">{c.role && `${c.role} · `}{c.issuer}</span>
          {href && <ArrowUpRight size={20} className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />}
        </span>
      </span>
    </>
  );
  return (
    <li className="paper-slot reveal" style={delay(index % 3, 110)}>
      {href ? <a href={href} target="_blank" rel="noreferrer" className={clsx("paper group", activity && "is-activity")}>{inner}</a> : <div className={clsx("paper group", activity && "is-activity")}>{inner}</div>}
    </li>
  );
}
