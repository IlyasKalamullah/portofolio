import clsx from "clsx";

/** Huruf depan pengirim; berwarna aksen bila pesannya belum dibaca. */
export function Avatar({ name, unread }: { name: string; unread: boolean }) {
  return (
    <span className={clsx("grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-lg font-bold", unread ? "bg-accent text-black" : "bg-ink-600 text-zinc-300")}>
      <span aria-hidden>{(name.trim()[0] ?? "?").toUpperCase()}</span>{unread && <span className="sr-only">Belum dibaca</span>}
    </span>
  );
}
