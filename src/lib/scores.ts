import "server-only";
import { createHash, randomUUID } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./prisma";
import { BOARD_SIZE, isGame, type GameKey, type ScoreRow } from "./scoreRules";

const KEEP = 100; // baris tersimpan per game

/** Kunci terpisah dari sesi admin: token permainan tidak boleh bisa dipakai untuk masuk admin. */
function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET belum di-set (min. 16 karakter).");
  return createHash("sha256").update(`game-run:${s}`).digest();
}

/** Bukti bahwa sebuah permainan benar dimulai, lengkap dengan waktunya. */
export const createRun = (game: GameKey) =>
  new SignJWT({ game, at: Date.now() }).setProtectedHeader({ alg: "HS256" }).setJti(randomUUID()).setExpirationTime("3h").sign(key());

export async function readRun(token: unknown) {
  try {
    const { payload } = await jwtVerify(String(token), key(), { algorithms: ["HS256"] });
    if (!isGame(payload.game) || typeof payload.at !== "number" || !payload.jti) return null;
    return { game: payload.game, id: payload.jti, seconds: (Date.now() - payload.at) / 1000 };
  } catch {
    return null;
  }
}

export const topScores = (game: GameKey, take = BOARD_SIZE): Promise<ScoreRow[]> =>
  prisma.score.findMany({ where: { game }, orderBy: [{ score: "desc" }, { createdAt: "asc" }], take, select: { id: true, name: true, score: true } });

/** Simpan skor bila lebih tinggi dari skor pemain itu sebelumnya, lalu buang baris di luar batas simpan. */
export async function saveScore(d: { game: GameKey; player: string; name: string; score: number; runId: string }) {
  await prisma.$executeRaw`
    INSERT INTO "Score" ("game", "player", "name", "score", "runId") VALUES (${d.game}, ${d.player}, ${d.name}, ${d.score}, ${d.runId})
    ON CONFLICT ("game", "player") DO UPDATE SET "name" = EXCLUDED."name", "score" = EXCLUDED."score", "runId" = EXCLUDED."runId", "createdAt" = CURRENT_TIMESTAMP
    WHERE EXCLUDED."score" > "Score"."score"`;
  await prisma.$executeRaw`
    DELETE FROM "Score" WHERE "game" = ${d.game} AND "id" NOT IN
      (SELECT "id" FROM "Score" WHERE "game" = ${d.game} ORDER BY "score" DESC, "createdAt" ASC LIMIT ${KEEP})`;
  return prisma.score.findUnique({ where: { game_player: { game: d.game, player: d.player } }, select: { id: true } });
}
