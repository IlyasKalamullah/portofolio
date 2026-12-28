/** Judul besar bagian: setiap kata naik bergantian saat terlihat, senada dengan nama di hero. */
export function RiseWords({ text, accent }: { text: string; accent?: string }) {
  return text.split(" ").map((w, i) => (
    <span key={i}>
      <span className="rise-line"><span className={`rise ${w === accent ? "text-accent" : ""}`} style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>{w}</span></span>{" "}
    </span>
  ));
}

export function SectionTitle({ title, desc, className = "mb-14 sm:mb-20" }: { title: string; desc?: string; className?: string }) {
  return (
    <div className={`reveal reveal-title ${className}`}>
      <h2 className="max-w-4xl text-balance font-display text-[2.75rem] font-bold leading-[.98] tracking-[-.04em] text-zinc-100 sm:text-7xl"><RiseWords text={title} /></h2>
      {desc && <p className="mt-5 max-w-xl text-zinc-400 sm:text-lg">{desc}</p>}
    </div>
  );
}
