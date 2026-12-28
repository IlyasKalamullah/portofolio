"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { login, type FormState } from "@/app/admin/actions";
import { useFormAction } from "@/lib/useFormAction";
import { btnIcon, btnPrimary } from "@/components/admin/ui";

const part = (h: number) => (h >= 4 && h < 11 ? "pagi" : h >= 11 && h < 15 ? "siang" : h >= 15 && h < 18 ? "sore" : "malam");

/** Halaman masuk: jam besar terbenam di balik bukit; cahaya adegan mengikuti waktu setempat. */
export function LoginScene({ next, firstName, back, front }: { next: string; firstName: string; back: React.ReactNode; front: React.ReactNode }) {
  const router = useRouter();
  const [state, onSubmit, pending] = useFormAction(login, undefined as FormState);
  const [show, setShow] = useState(false);
  const [now, setNow] = useState<Date | null>(null); // diisi di browser agar sesuai jam setempat
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!state?.redirectTo) return;
    const to = state.redirectTo;
    const t = setTimeout(() => { router.replace(to); router.refresh(); }, 1100);
    return () => clearTimeout(t);
  }, [state, router]);

  const success = !!state?.redirectTo;
  const err = !!state?.error && !pending;
  const time = now ? part(now.getHours()) : undefined;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <main className="login-scene always-dark" data-time={time} data-open={success || undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        stage.current?.style.setProperty("--mx", (e.clientX / window.innerWidth - .5).toFixed(3));
        stage.current?.style.setProperty("--my", (e.clientY / window.innerHeight - .5).toFixed(3));
      }}>
      <div className="login-stage hero-stage" ref={stage} aria-hidden>
        {back}
        <div className="login-clock">{now && <span className="login-clock-in">{pad(now.getHours())}<i>:</i>{pad(now.getMinutes())}</span>}</div>
        {front}
      </div>
      <div className="login-shade" aria-hidden />

      <div className="login-panel">
        <h1 className="font-display text-3xl font-bold tracking-[-.035em] text-zinc-100 sm:text-4xl">
          {time ? `Selamat ${time}` : "Selamat datang"}{firstName && `, ${firstName}`}
        </h1>
        <form onSubmit={onSubmit} className={clsx("login-bar", err && "login-bar-error")}>
          <input type="hidden" name="next" value={next} />
          <label className="login-field">
            <span>Email</span>
            <input name="email" type="email" required autoComplete="username" aria-invalid={err} />
          </label>
          <div className="login-field relative">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" aria-invalid={err} className="!pr-12" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Sembunyikan password" : "Lihat password"} className={clsx(btnIcon, "!absolute right-2 top-1/2 -translate-y-1/2")}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button disabled={pending || success} className={clsx(btnPrimary, "min-h-14 !rounded-2xl px-8 text-base")}>
            {success ? <><Check size={18} strokeWidth={3} /> Berhasil</> : pending ? <><Loader2 size={18} className="animate-spin" /> Memeriksa</> : <>Masuk <ArrowRight size={18} /></>}
          </button>
        </form>
        <p role="alert" className="min-h-6 text-[.95rem] font-medium text-[#ffb4a2]">{err && state?.error}</p>
      </div>
    </main>
  );
}
