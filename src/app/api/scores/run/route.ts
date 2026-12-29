import { NextResponse } from "next/server";
import { createRun } from "@/lib/scores";
import { isGame } from "@/lib/scoreRules";

/** Dipanggil saat permainan dimulai. */
export async function POST(req: Request) {
  const { game } = await req.json().catch(() => ({}));
  if (!isGame(game)) return NextResponse.json({ error: "game" }, { status: 400 });
  return NextResponse.json({ token: await createRun(game) });
}
