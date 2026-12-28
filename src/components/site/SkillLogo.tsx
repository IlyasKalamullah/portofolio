export type SkillLogoData = { name: string; path: string | null; color: string; iconUrl?: string | null };

/** Logo teknologi: ikon dari admin → logo merek → huruf depan. */
export function SkillLogo({ logo, className }: { logo: SkillLogoData; className: string }) {
  if (logo.iconUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo.iconUrl} alt="" loading="lazy" decoding="async" className={`${className} object-contain`} />;
  }
  if (logo.path) return <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d={logo.path} /></svg>;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <text x="12" y="19" textAnchor="middle" fontSize="20" fontWeight="700">{logo.name[0]}</text>
    </svg>
  );
}
