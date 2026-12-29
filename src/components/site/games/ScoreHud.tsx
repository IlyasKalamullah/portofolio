import { Star, Trophy } from "lucide-react";

type Extra = { label: string; value: React.ReactNode; icon: React.ReactNode };

/** Skor saat bermain: angka besar di kiri, info tambahan dan rekor pribadi di kanan. */
export function ScoreHud({ label, score, best, bestLabel, recordLabel, extra }: { label: string; score: number; best: number; bestLabel: string; recordLabel: string; extra: Extra }) {
  const record = best > 0 && score > best;
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-zinc-400">{label}</p>
        <p className="font-display text-[3.25rem] font-bold leading-[.95] tracking-[-.04em] tabular-nums text-accent">{score}</p>
      </div>
      <dl className="grid shrink-0 gap-1 pb-1 text-sm">
        <Line icon={extra.icon} label={extra.label} value={extra.value} />
        <Line icon={record ? <Star size={14} className="fill-current text-accent" /> : <Trophy size={14} />} label={record ? recordLabel : bestLabel} value={record ? score : best} on={record} />
      </dl>
    </div>
  );
}

function Line({ icon, label, value, on }: Extra & { on?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-zinc-400">
      <span aria-hidden>{icon}</span>
      <dt className={on ? "text-accent" : undefined}>{label}</dt>
      <dd className="ml-auto min-w-10 text-right font-display text-lg font-bold leading-6 tabular-nums text-zinc-100">{value}</dd>
    </div>
  );
}
