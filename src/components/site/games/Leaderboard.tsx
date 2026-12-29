"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { Loader2, Star } from "lucide-react";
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

  const place = (rows?.filter((r) => r.id !== mine?.id && r.score >= score).length ?? 0) + 1;
  const isMe = (r?: ScoreRow) => !!r && r.id === mine?.id;
  const top = rows?.[0]?.score || 1;

  return (
    <section aria-labelledby="board-title" className="overflow-hidden rounded-[2rem] border border-white/10 bg-ink-800">
      <div aria-live="polite">
        {finished && score > 0 && rows && (
          <div className="bg-accent/10 p-5 sm:px-7 sm:py-6">
            {canSave ? (
              <form onSubmit={submit} className="grid gap-x-8 gap-y-3 sm:grid-cols-[1fr_1.35fr] sm:items-center">
                <label htmlFor="score-name" className="text-zinc-300"><b className="block font-display text-3xl font-bold leading-tight tracking-tight text-accent">{t.place.replace("{n}", String(place))}</b> {t.enter}</label>
                <div className="min-w-0">
                <div className="flex flex-wrap gap-2">
                  <input id="score-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} required autoComplete="nickname" placeholder={t.name} aria-describedby="score-hint"
                    className="min-h-11 min-w-0 flex-1 basis-40 rounded-full border border-white/15 bg-ink px-4 text-base text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-accent focus:ring-2 focus:ring-accent/25" />
                  <button disabled={saving} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 text-sm font-semibold text-black transition hover:bg-accent-soft disabled:opacity-60 sm:flex-none">
                    {saving && <Loader2 size={16} className="animate-spin" aria-hidden />}{saving ? t.saving : t.save}
                  </button>
                </div>
                <p id="score-hint" className="mt-2 text-xs text-zinc-400">{t.hint}</p>
                {error && <p role="alert" className="mt-2 text-sm text-red-400 light:text-red-700">{error}</p>}
                </div>
              </form>
            ) : (
              <p className="text-zinc-200"><b className="block font-display text-2xl font-bold tracking-tight text-accent">{saved ? t.saved : `${t.yours}: ${score}`}</b>{!saved && (beaten ? t.keep : t.need.replace("{n}", String(last - score + 1)))}</p>
            )}
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-[1.2fr_1fr]">
        {/* Tiga teratas berdiri di atas awan */}
        <div className="score-top">
          <h3 id="board-title" className="font-display text-2xl font-bold leading-tight tracking-tight text-zinc-100">{t.title} <span className="block text-base font-medium text-zinc-400">{GAME_LABEL[game]}</span></h3>
          {failed && !rows ? (
            <p className="mt-3 text-sm text-zinc-200">{t.failed} <button type="button" onClick={load} className="min-h-10 px-2 font-semibold text-accent hover:underline">{t.retry}</button></p>
          ) : rows?.length === 0 && <p className="mt-3 max-w-56 text-zinc-200">{t.empty}</p>}
          <ol className="score-clouds" aria-busy={!rows}>
            {[0, 1, 2].map((i) => {
              const r = rows?.[i];
              return (
                <li key={r ? `${r.id}-${r.score}` : `kosong-${i}`} aria-hidden={!r || undefined} data-empty={!r || undefined} data-me={isMe(r) || undefined}>
                  {r && (
                    <span className="block px-1">
                      {i === 0 && <Star size={26} className="mx-auto mb-1 fill-current text-[#ffd97a] light:text-[#f0a03c]" aria-hidden />}
                      <span className="line-clamp-2 text-sm font-medium leading-tight text-zinc-100 [overflow-wrap:anywhere]">{r.name}{isMe(r) && ` (${t.you})`}</span>
                      <span className={clsx("block font-display font-bold leading-none tracking-tight tabular-nums text-zinc-100", i ? "mt-1 text-2xl" : "mt-1.5 text-4xl")}>{r.score}</span>
                    </span>
                  )}
                  <span className="score-cloud">
                    <svg viewBox="0 0 100 36" aria-hidden><rect y="13" width="100" height="21" rx="10.5" /><ellipse cx="32" cy="18" rx="19" ry="14" /><ellipse cx="64" cy="16.5" rx="23" ry="15.5" /></svg>
                    <b>{i + 1}</b>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Peringkat 4 sampai 10; garisnya membandingkan skor dengan juara satu */}
        <ol start={4} className={clsx("grid content-center px-5 py-4 sm:px-7", rows && rows.length < 4 && "max-sm:hidden")} aria-busy={!rows}>
          {Array.from({ length: BOARD_SIZE - 3 }, (_, n) => {
            const r = rows?.[n + 3];
            const me = isMe(r);
            return (
              <li key={r?.id ?? `kosong-${n}`} aria-hidden={!r || undefined} className={clsx("relative flex min-h-11 items-center gap-3", !rows && "animate-pulse", rows && !r && "max-sm:hidden")}>
                <span className={clsx("w-6 shrink-0 font-display font-bold tabular-nums", me ? "text-accent" : "text-zinc-500")}>{n + 4}</span>
                <span className={clsx("min-w-0 flex-1 truncate", me ? "font-semibold text-accent" : "text-zinc-200")}>{r?.name}{me && <span className="ml-2 text-xs font-normal">({t.you})</span>}</span>
                {r && <span className={clsx("font-display font-bold tabular-nums", me ? "text-accent" : "text-zinc-100")}>{r.score}</span>}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-white/[0.08]">
                  {r && <span className={clsx("block h-full rounded-full", me ? "bg-accent" : "bg-accent/50")} style={{ width: `${Math.max(3, (r.score / top) * 100)}%` }} />}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
