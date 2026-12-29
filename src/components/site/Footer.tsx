import { dict, type Lang } from "@/lib/i18n";

export function Footer({ lang, name }: { lang: Lang; name: string }) {
  return (
    <footer className="always-dark border-t border-white/10 bg-ink-900">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-zinc-500 sm:flex-row">
        <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
        <a href="#top" className="-my-2 py-2 hover:text-white">{dict[lang].footer} ↑</a>
      </div>
    </footer>
  );
}
