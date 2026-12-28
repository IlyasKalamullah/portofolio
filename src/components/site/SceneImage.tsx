/** HP tegak memakai potongan gambar yang lebih kecil (harus sama dengan media query .hero-img di globals.css). */
const PHONE = "(max-width: 640px) and (max-aspect-ratio: 7/10)";

/** Satu gambar lapisan adegan senja (public/hero). `wide`: selalu gambar utuh, untuk bidang melebar di dalam .scene-wide. */
export function SceneImage({ name, first, lazy, wide }: { name: string; first?: boolean; lazy?: boolean; wide?: boolean }) {
  return (
    <picture>
      {!wide && <source media={PHONE} srcSet={`/hero/${name}-m.webp`} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hero-img" loading={lazy ? "lazy" : undefined} src={`/hero/${name}.webp`} alt="" draggable={false} decoding="async" fetchPriority={first ? "high" : undefined} />
    </picture>
  );
}
