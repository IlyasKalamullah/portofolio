import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({ title, desc, back, children }: { title: string; desc?: string; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <header className="mb-8 sm:mb-10">
      {back && (
        <Link href={back.href} className="mb-2 inline-flex min-h-10 items-center gap-2 text-sm text-zinc-500 transition hover:text-zinc-100">
          <ArrowLeft size={16} /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <div className="min-w-0">
          <h1 className="text-balance break-words font-display text-4xl font-bold leading-[1.02] tracking-[-.045em] sm:text-6xl">{title}</h1>
          {desc && <p className="mt-2 max-w-2xl text-zinc-400">{desc}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
