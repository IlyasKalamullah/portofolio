"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Award, Briefcase, FileUser, ExternalLink, FolderKanban, GraduationCap, House, LogOut, Mail, Menu, Sparkles, Trophy, User, X } from "lucide-react";
import clsx from "clsx";
import { logout } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/ThemeToggle";
import { btnIcon } from "./ui";
import { SceneImage } from "@/components/site/SceneImage";

const nav = [
  { items: [
    { href: "/admin", label: "Beranda", icon: House },
    { href: "/admin/messages", label: "Pesan", icon: Mail },
    { href: "/admin/scores", label: "Papan skor", icon: Trophy },
  ] },
  { title: "Isi website", items: [
    { href: "/admin/profile", label: "Profil", icon: User },
    { href: "/admin/projects", label: "Proyek", icon: FolderKanban },
    { href: "/admin/experience", label: "Pengalaman", icon: Briefcase },
    { href: "/admin/education", label: "Pendidikan", icon: GraduationCap },
    { href: "/admin/skills", label: "Skill", icon: Sparkles },
    { href: "/admin/certificates", label: "Sertifikat", icon: Award },
  ] },
  { title: "Dokumen", items: [{ href: "/admin/cv", label: "Buat CV", icon: FileUser }] },
];

export function Sidebar({ unread, email, name, avatarUrl }: { unread: number; email: string; name: string; avatarUrl: string | null }) {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => { drawer.current?.close(); }, [path]);

  const brand = (
    <Link href="/admin" className="flex min-w-0 items-center gap-3">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
      ) : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-display font-bold text-black">{name[0]}</span>}
      <span className="min-w-0">
        <span className="block truncate font-display font-bold leading-tight">{name}</span>
        <span className="block text-sm leading-tight text-zinc-500">Admin</span>
      </span>
    </Link>
  );

  // adegan senja di kaki menu
  const scene = <div className="side-scene scene-wide" aria-hidden><div className="hero-stage"><SceneImage name="sky" lazy wide /><SceneImage name="hill" lazy wide /></div></div>;

  const item = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[.95rem] transition";
  const links = (
    <>
      <nav className="flex-1 space-y-6 overflow-y-auto py-6" aria-label="Menu admin">
        {nav.map((g, i) => (
          <div key={i}>
            {g.title && <p className="mb-1.5 px-3 text-sm text-zinc-500">{g.title}</p>}
            {g.items.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? path === href : path.startsWith(href);
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => drawer.current?.close()}
                  className={clsx(item, active ? "bg-accent font-semibold text-black" : "text-zinc-100 hover:bg-white/10")}>
                  <Icon size={18} aria-hidden />
                  <span className="flex-1">{label}</span>
                  {href === "/admin/messages" && unread > 0 && (
                    <span className={clsx("rounded-full px-2 text-xs font-bold leading-5 tabular-nums", active ? "bg-black/20" : "bg-accent text-black")}>{unread}<span className="sr-only"> belum dibaca</span></span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="pt-3">
        <Link href="/" target="_blank" className={clsx(item, "text-zinc-100 hover:bg-white/10")}><ExternalLink size={18} aria-hidden /> Lihat website</Link>
        <form action={logout}>
          <button className={clsx(item, "text-zinc-100 hover:bg-white/10")}><LogOut size={18} aria-hidden /> Keluar</button>
        </form>
        <div className="flex items-center gap-2 pl-3 pt-2">
          <p className="min-w-0 flex-1 truncate text-xs text-zinc-300" title={email}>{email}</p>
          <ThemeToggle className="max-lg:hidden" />
        </div>
      </div>
    </>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-ink px-4 py-3 lg:hidden">
        {brand}
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button type="button" className={btnIcon} onClick={() => drawer.current?.showModal()} aria-label="Buka menu"><Menu size={22} /></button>
        </div>
      </div>
      <dialog ref={drawer} className="admin-drawer always-dark lg:hidden" aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="relative isolate flex h-full flex-col p-4">
          {scene}
          <div className="flex items-center justify-between gap-2">{brand}<button type="button" className={btnIcon} onClick={() => drawer.current?.close()} aria-label="Tutup menu"><X size={20} /></button></div>
          {links}
        </div>
      </dialog>
      <aside className="always-dark sticky top-0 isolate hidden h-screen w-64 shrink-0 flex-col bg-ink-900 p-4 text-zinc-100 lg:flex">
        {scene}
        {brand}
        {links}
      </aside>
    </>
  );
}
