import Link from "next/link";
import clsx from "clsx";
import { ArrowLeft, Mail, MailOpen, Trash2, Reply } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteMessage, toggleMessageRead } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Avatar } from "@/components/admin/Avatar";
import { btnGhost, btnPrimary, panel } from "@/components/admin/ui";

export const metadata = { title: "Pesan" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const [{ id }, messages] = await Promise.all([searchParams, prisma.message.findMany({ orderBy: { createdAt: "desc" } })]);
  const picked = messages.find((m) => String(m.id) === id); // di HP: daftar dulu, isi pesan setelah dipilih
  const m = picked ?? messages[0];
  const unread = messages.filter((x) => !x.read).length;

  return (
    <>
      <PageHeader title="Pesan" desc={messages.length ? `${messages.length} pesan dari formulir kontak, ${unread} belum dibaca.` : undefined} />
      {!m ? (
        <p className="text-zinc-400">Belum ada pesan. Pesan dari formulir kontak di website akan muncul di sini.</p>
      ) : (
        <div className="gap-4 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)] xl:gap-8">
          <ul className={clsx("lg:max-h-[70vh] lg:overflow-y-auto", picked && "hidden lg:block")}>
            {messages.map((x) => (
              <li key={x.id}>
                <Link href={`/admin/messages?id=${x.id}`} scroll={false} aria-current={x.id === m.id || undefined}
                  className={clsx("flex items-center gap-3 rounded-2xl p-3 transition", x.id === m.id ? "lg:bg-white/10" : "hover:bg-white/[.05]")}>
                  <Avatar name={x.name} unread={!x.read} />
                  <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className={clsx("truncate", !x.read && "font-semibold")}>{x.name}</span>
                    <time className="ml-auto shrink-0 text-sm text-zinc-500">{x.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" })}</time>
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-sm text-zinc-500">{x.subject || x.message}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <article className={clsx(panel, "self-start p-5 sm:p-8", !picked && "hidden lg:block")}>
            <Link href="/admin/messages" className="mb-3 inline-flex min-h-10 items-center gap-2 text-sm text-zinc-500 lg:hidden"><ArrowLeft size={16} /> Semua pesan</Link>
            <h2 className="break-words font-display text-3xl font-bold tracking-[-.035em] sm:text-4xl">{m.subject || "Tanpa subjek"}</h2>
            <p className="mt-2 break-words text-zinc-400">{m.name}, <a href={`mailto:${m.email}`} className="text-accent hover:underline">{m.email}</a></p>
            <time className="text-sm text-zinc-500">{m.createdAt.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })}</time>
            <p className="mt-6 max-w-prose whitespace-pre-line break-words leading-relaxed text-zinc-200 sm:text-lg">{m.message}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject ?? "Pesan dari portofolio"))}`} className={btnPrimary}><Reply size={16} /> Balas</a>
              <ConfirmButton action={toggleMessageRead.bind(null, m.id, !m.read)} confirmText={null} className={btnGhost}>
                {m.read ? <><Mail size={16} /> Tandai belum dibaca</> : <><MailOpen size={16} /> Tandai dibaca</>}
              </ConfirmButton>
              <ConfirmButton action={deleteMessage.bind(null, m.id)} confirmTitle="Hapus pesan ini?" confirmText={`Pesan dari ${m.name} tidak bisa dikembalikan.`} className={btnGhost}><Trash2 size={16} /> Hapus</ConfirmButton>
            </div>
          </article>
        </div>
      )}
    </>
  );
}
