import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { readRun, saveScore, topScores } from "@/lib/scores";
import { cleanName, isGame, maxScore } from "@/lib/scoreRules";

const PER_MINUTE = 20; // batas skor baru per game, menahan pengiriman massal
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: NextRequest) {
  const game = req.nextUrl.searchParams.get("game");
  if (!isGame(game)) return fail("game", 400);
  try {
    return NextResponse.json({ rows: await topScores(game) }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=5" } });
  } catch {
    return fail("server", 500);
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const run = await readRun(body?.token);
  if (!run) return fail("run", 400);
  const name = cleanName(body.name);
  if (!name) return fail("name", 400);
  const { score, player } = body;
  if (typeof player !== "string" || !/^[0-9a-f-]{36}$/.test(player)) return fail("player", 400);
  if (!Number.isInteger(score) || score <= 0 || score > maxScore(run.game, run.seconds)) return fail("score", 400);
  try {
    const recent = await prisma.score.count({ where: { game: run.game, createdAt: { gt: new Date(Date.now() - 60_000) } } });
    if (recent >= PER_MINUTE) return fail("busy", 429);
    const saved = await saveScore({ game: run.game, player, name, score, runId: run.id });
    return NextResponse.json({ id: saved?.id ?? null, rows: await topScores(run.game) });
  } catch (e) {
    // 23505 = permainan ini sudah pernah dikirim
    return JSON.stringify(e, Object.getOwnPropertyNames(e as object)).includes("23505") ? fail("run", 409) : fail("server", 500);
  }
}
