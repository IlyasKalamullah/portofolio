"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { Loader2, Trophy } from "lucide-react";
import { BOARD_SIZE, GAME_LABEL, NAME_MAX, type GameKey, type ScoreRow } from "@/lib/scoreRules";
import { useT } from "../Lang";

export type GameEvents = { onStart: () => void; onEnd: (score: number) => void };
export type Finished = { score: number; token: Promise<string | null> | null };
type Mine = { id: number; score: number };

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/** Catat waktu mulai di server; permainan tetap jalan walau ini gagal. */
export const startRun = (game: GameKey): Promise<string | null> =>
  post("/api/scores/run", { game }).then((r) => (r.ok ? r.json() : null)).then((d) => d?.token ?? null).catch(() => null);

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* storage diblokir, abaikan */ }
}
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}
let session = "";
/** Kode acak pemain, supaya satu orang hanya punya satu baris per game. */
function playerId() {
  session ||= read("game-player") || uuid();
  write("game-player", session);
  return session;
}
function readMine(game: GameKey): Mine | null {
  try { return JSON.parse(read(`game-${game}-saved`) ?? "null"); } catch { return null; }
}

export function Leaderboard({ game, finished }: { game: GameKey; finished: Finished | null }) {
  const t = useT().games.board;
  const [rows, setRows] = useState<ScoreRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [mine, setMine] = useState<Mine | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRun, setSavedRun] = useState<Finished | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const r = await fetch(`/api/scores?game=${game}`);
      if (!r.ok) throw new Error();
      setRows((await r.json()).rows);
    } catch { setFailed(true); }
  }, [game]);
  useEffect(() => {
    setMine(readMine(game));
    setName(read("game-name") ?? "");
    load();
  }, [game, load]);
  useEffect(() => setError(null), [finished]);

  // baris yang dihapus admin tidak lagi dihitung sebagai skor tersimpan
  const myRow = rows?.find((r) => r.id === mine?.id);
  const last = rows && rows.length >= BOARD_SIZE ? rows[rows.length - 1].score : 0;
  const score = finished?.score ?? 0;
  const saved = !!finished && savedRun === finished;
  const beaten = !!myRow && score <= myRow.score;
  const canSave = !!finished && !saved && !!rows && score > last && !beaten;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finished || saving) return;
    setSaving(true);
    setError(null);
    try {
      const token = await finished.token;
      if (!token) { setError(t.errors.run); return; }
      const r = await post("/api/scores", { token, name, score, player: playerId() });
      const d = await r.json();
      if (!r.ok) { setError(d.error === "name" ? t.errors.name : d.error === "busy" ? t.errors.busy : d.error === "server" ? t.errors.other : t.errors.run); return; }
      setRows(d.rows);
      if (d.id) { setMine({ id: d.id, score }); write(`game-${game}-saved`, JSON.stringify({ id: d.id, score })); }
      write("game-name", name.trim());
      setSavedRun(finished);
    } catch {
      setError(t.errors.other);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="board-title" className="rounded-[2rem] border border-white/10 bg-ink-800 p-5 sm:p-8">
      <h3 id="board-title" className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl font-bold tracking-tight">
        <Trophy size={20} className="self-center text-accent" aria-hidden /> {t.title} <span className="text-base font-medium text-zinc-500">{GAME_LABEL[game]}</span>
      </h3>

      <div aria-live="polite">
        {finished && score > 0 && rows && (
          <div className="mt-5 rounded-2xl border border-accent/30 bg-accent/10 p-4">
            {canSave ? (
              <form onSubmit={submit}>
                <label htmlFor="score-name" className="text-sm text-zinc-200"><b className="font-display text-lg text-accent">{score}</b> · {t.enter}</label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input id="score-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} required autoComplete="nickname" placeholder={t.name} aria-describedby="score-hint"
                    className="min-h-11 min-w-0 flex-1 basis-40 rounded-full border border-white/15 bg-ink px-4 text-base text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-accent focus:ring-2 focus:ring-accent/25" />
                  <button disabled={saving} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-black transition hover:bg-accent-soft disabled:opacity-60 sm:flex-none">
                    {saving && <Loader2 size={16} className="animate-spin" aria-hidden />}{saving ? t.saving : t.save}
                  </button>
                </div>
                <p id="score-hint" className="mt-2 text-xs text-zinc-400">{t.hint}</p>
                {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
              </form>
            ) : (
              <p className="text-sm text-zinc-200">{saved ? `🏆 ${t.saved}` : <>{t.yours}: <b className="text-accent">{score}</b>. {beaten ? t.keep : t.need.replace("{n}", String(last - score + 1))}</>}</p>
            )}
          </div>
        )}
      </div>

      {failed && !rows ? (
        <p className="mt-5 text-sm text-zinc-400">{t.failed} <button type="button" onClick={load} className="min-h-10 px-2 font-semibold text-accent hover:underline">{t.retry}</button></p>
      ) : (
        <>
          {rows?.length === 0 && <p className="mt-4 text-sm text-zinc-400">{t.empty}</p>}
          <ol className="mt-4 grid gap-x-10 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-5" aria-busy={!rows}>
            {Array.from({ length: BOARD_SIZE }, (_, i) => {
              const r = rows?.[i];
              const me = !!r && r.id === mine?.id;
              return (
                <li key={r?.id ?? `kosong-${i}`} aria-hidden={!r || undefined} className={clsx("flex min-h-11 items-center gap-3 border-b border-white/[0.07] text-[.95rem]", me && "text-accent", !r && !rows && "animate-pulse")}>
                  <span className={clsx("w-6 shrink-0 text-right font-display font-bold tabular-nums", r && i < 3 ? "text-accent" : "text-zinc-500")}>{i + 1}</span>
                  <span className={clsx("min-w-0 flex-1 truncate", me && "font-semibold", !r && "text-zinc-600")}>{r ? r.name : "—"}{me && <span className="ml-2 text-xs font-normal">({t.you})</span>}</span>
                  {r && <span className="font-display font-bold tabular-nums">{r.score}</span>}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
