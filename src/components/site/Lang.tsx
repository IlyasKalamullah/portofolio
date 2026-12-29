"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { dict, localPath, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("id");

/** Menentukan bahasa untuk semua komponen di dalamnya. */
export function LangProvider({ lang, className, children }: { lang: Lang; className?: string; children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    return () => { document.documentElement.lang = "id"; };
  }, [lang]);
  return <LangContext.Provider value={lang}><div lang={lang} className={className}>{children}</div></LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
export const useT = () => dict[useLang()];

/** Tombol ganti bahasa; membuka halaman yang sama dalam bahasa lain. */
export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const path = usePathname().replace(/^\/en(?=\/|$)/, "") || "/";
  const other: Lang = lang === "id" ? "en" : "id";
  const label = other === "en" ? "View in English" : "Lihat dalam bahasa Indonesia";
  return (
    <a href={localPath(other, path)} hrefLang={other} lang={other} aria-label={label} title={label}
      className={clsx("grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-xs font-semibold text-zinc-300 transition hover:border-accent/50 hover:text-accent", className)}>
      {other.toUpperCase()}
    </a>
  );
}
