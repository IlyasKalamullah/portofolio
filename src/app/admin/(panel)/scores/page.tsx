import { Trash2 } from "lucide-react";
import { topScores } from "@/lib/scores";
import { GAMES, GAME_LABEL } from "@/lib/scoreRules";
import { deleteScore } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { btnIcon, panel } from "@/components/admin/ui";

export const metadata = { title: "Papan skor" };

export default async function ScoresPage() {
  const boards = await Promise.all(GAMES.map(async (game) => ({ game, rows: await topScores(game, 100) })));
  return (
    <>
      <PageHeader title="Papan skor" desc="Pengunjung melihat 10 skor teratas tiap game. Hapus nama yang tidak pantas atau skor yang mencurigakan di sini." />
      <div className="grid gap-4 xl:grid-cols-3">
        {boards.map(({ game, rows }) => (
          <section key={game} className={`${panel} self-start p-5`}>
            <h2 className="font-display text-xl font-bold tracking-tight">{GAME_LABEL[game]}</h2>
            {rows.length === 0 ? <p className="mt-2 text-zinc-400">Belum ada skor.</p> : (
              <ol className="mt-2">
                {rows.map((r, i) => (
                  <li key={r.id} className="flex min-h-12 items-center gap-3 border-b border-white/[0.07] last:border-0">
                    <span className="w-6 shrink-0 text-right tabular-nums text-zinc-500">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{r.name}</span>
                    <span className="font-semibold tabular-nums">{r.score}</span>
                    <ConfirmButton action={deleteScore.bind(null, r.id)} title={`Hapus skor ${r.name}`} confirmTitle="Hapus skor ini?" confirmText={`Skor ${r.score} dari ${r.name} tidak bisa dikembalikan.`} className={btnIcon}><Trash2 size={16} /></ConfirmButton>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
