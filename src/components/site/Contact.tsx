import { Mail, MapPin, Phone } from "lucide-react";
import type { Profile } from "@prisma/client";
import { dict, type Lang } from "@/lib/i18n";
import { Fireflies } from "./Ornaments";
import { MacWindow } from "./MacWindow";
import { ContactForm } from "./ContactForm";
import { Socials } from "./Socials";
import { RiseWords } from "./SectionTitle";
import { SceneImage } from "./SceneImage";

/** Penutup: adegan hero muncul lagi, kali ini saat hari mulai gelap. */
export function Contact({ lang, profile }: { lang: Lang; profile: Profile }) {
  const t = dict[lang].contact;
  const phone = profile.phone?.replace(/\D/g, "");
  const link = "inline-flex items-center gap-3 transition hover:text-accent";
  return (
    <section id="contact" className="contact-scene always-dark">
      <div className="contact-backdrop" aria-hidden>
        <div className="hero-stage">
          <SceneImage name="sky" lazy />
          <div className="hero-clouds hero-clouds-near" />
          <SceneImage name="hill" lazy />
        </div>
        <div className="contact-shade" />
        <Fireflies />
      </div>
      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-28 sm:pt-36">
        <div className="reveal reveal-title">
          <h2 className="font-display text-[3.4rem] font-bold leading-[.92] tracking-[-.05em] text-zinc-100 sm:text-8xl lg:text-9xl"><RiseWords text={t.title} accent={t.accent} /></h2>
          <p className="mt-6 max-w-md text-zinc-200 sm:text-lg">{t.desc}</p>
        </div>
        <div className="reveal mt-12 max-w-xl"><MacWindow title={t.window} className="mac-glass"><ContactForm /></MacWindow></div>
        <div className="reveal mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-zinc-200">
          {profile.email && <a href={`mailto:${profile.email}`} className={link}><Mail size={16} />{profile.email}</a>}
          {phone && <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" className={link}><Phone size={16} />+{phone}</a>}
          {profile.location && <span className="inline-flex items-center gap-3"><MapPin size={16} />{profile.location}</span>}
        </div>
        <div className="reveal mt-8"><Socials profile={profile} compact /></div>
      </div>
    </section>
  );
}
