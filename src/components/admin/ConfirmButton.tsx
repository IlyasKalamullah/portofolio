"use client";

import { useRef, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { btnDanger, btnGhost } from "./ui";

/** Tombol aksi; bila `confirmText` diisi, bertanya dulu lewat dialog. */
export function ConfirmButton({
  action,
  confirmText = "Data yang dihapus tidak bisa dikembalikan.",
  confirmTitle = "Hapus data ini?",
  className,
  children,
  title,
}: {
  action: () => Promise<void>;
  confirmText?: string | null;
  confirmTitle?: string;
  className?: string;
  children: React.ReactNode;
  title?: string;
}) {
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" title={title} aria-label={title} disabled={pending} className={className}
        onClick={() => (confirmText ? dialog.current?.showModal() : start(() => action()))}>
        {pending ? <Loader2 size={16} className="animate-spin" /> : children}
      </button>
      {confirmText && (
        <dialog ref={dialog} className="admin-dialog" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
          <div className="p-6">
            <h2 className="font-display text-xl font-bold tracking-tight">{confirmTitle}</h2>
            <p className="mt-2 text-zinc-400">{confirmText}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" className={btnGhost} onClick={() => dialog.current?.close()}>Batal</button>
              <button type="button" className={btnDanger} onClick={() => { dialog.current?.close(); start(() => action()); }}>Hapus</button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
