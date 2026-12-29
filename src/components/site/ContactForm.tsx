"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useLang, useT } from "./Lang";
import { sendMessage, type ContactState } from "@/app/actions";
import { useFormAction } from "@/lib/useFormAction";

const row = "flex items-center gap-3 border-b border-white/10 px-5 transition-colors focus-within:bg-white/5";
const input = "min-w-0 flex-1 bg-transparent py-3.5 text-zinc-100 outline-none placeholder:text-zinc-500";

export function ContactForm() {
  const lang = useLang();
  const t = useT().contact;
  const [state, onSubmit, pending] = useFormAction(sendMessage, undefined as ContactState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);

  return (
    <form ref={ref} onSubmit={onSubmit}>
      <input type="hidden" name="lang" value={lang} />
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className={row}><span className="w-16 shrink-0 text-sm text-zinc-400">{t.name}</span><input name="name" required autoComplete="name" placeholder={t.namePh} className={input} /></label>
      <label className={row}><span className="w-16 shrink-0 text-sm text-zinc-400">Email</span><input name="email" type="email" required autoComplete="email" placeholder={t.emailPh} className={input} /></label>
      <label className={row}><span className="w-16 shrink-0 text-sm text-zinc-400">{t.subject}</span><input name="subject" placeholder={t.optional} className={input} /></label>
      <textarea name="message" required rows={5} aria-label={t.message} placeholder={t.messagePh} className="block w-full resize-y bg-transparent px-5 py-4 text-zinc-100 outline-none transition-colors placeholder:text-zinc-500 focus:bg-white/5" />
      <div className="flex flex-wrap items-center justify-end gap-4 border-t border-white/10 p-4">
      {state?.error && <p role="alert" className="mr-auto text-sm text-red-400">{state.error}</p>}
      {state?.ok && <p role="status" className="mr-auto flex items-center gap-2 text-sm text-accent"><CheckCircle2 size={16} /> {t.sent}</p>}
      <button disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition hover:bg-accent-soft disabled:opacity-60">
        {pending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {t.send}
      </button>
      </div>
    </form>
  );
}
