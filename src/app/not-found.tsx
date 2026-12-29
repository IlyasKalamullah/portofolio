"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dict, localPath } from "@/lib/i18n";

export default function NotFound() {
  const lang = /^\/en(\/|$)/.test(usePathname() ?? "") ? "en" : "id";
  const t = dict[lang].notFound;
  return (
    <div lang={lang} className="dusk grid min-h-screen place-items-center bg-ink px-5 text-center">
      <div>
        <p className="font-display text-8xl font-bold text-accent">404</p>
        <p className="mt-2 text-zinc-400">{t.text}</p>
        <Link href={localPath(lang, "/")} className="mt-6 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-ink hover:bg-accent hover:text-black">{t.home}</Link>
      </div>
    </div>
  );
}
