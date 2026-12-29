/** Aturan papan skor yang tidak butuh server, supaya bisa dipakai di browser dan diuji sendiri. */
export const GAMES = ["smash", "run", "cloud"] as const;
export type GameKey = (typeof GAMES)[number];
export type ScoreRow = { id: number; name: string; score: number };
export const GAME_LABEL: Record<GameKey, string> = { smash: "Bug Smasher", run: "Dev Runner", cloud: "Cloud Jump" };
export const BOARD_SIZE = 10;
export const NAME_MAX = 16;

export const isGame = (v: unknown): v is GameKey => GAMES.includes(v as GameKey);

/** Skor tertinggi yang masuk akal setelah bermain sekian detik; angkanya mengikuti kecepatan tiap game. */
export function maxScore(game: GameKey, seconds: number) {
  const t = Math.max(0, seconds) + 5; // kelonggaran jaringan lambat
  if (game === "smash") return t < 30 ? 0 : 3000; // satu ronde selalu 30 detik
  if (game === "run") {
    const ramp = Math.min(t, (880 - 360) / 14);
    const dist = 360 * ramp + 7 * ramp * ramp + 880 * (t - ramp);
    return Math.floor(dist / 10 + 50 * (dist / 900 + 1));
  }
  const climb = 360 * t; // 173 px per 0,48 detik
  return Math.floor(climb / 10 + 50 * (climb / 200 + 2));
}

const BLOCKED = /anjing|anjg|bangsat|kontol|memek|ngentot|jancok|goblok|tolol|fuck|bitch|nigg|cunt/;
/** Merapikan nama; mengembalikan null bila tidak boleh dipakai. */
export function cleanName(raw: unknown) {
  const name = String(raw ?? "").normalize("NFKC").replace(/[^\p{L}\p{M}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX).trim();
  if (!/[\p{L}\p{N}]/u.test(name)) return null;
  return BLOCKED.test(name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")) ? null : name;
}
