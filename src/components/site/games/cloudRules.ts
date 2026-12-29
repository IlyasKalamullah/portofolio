/** Aturan game Cloud Jump (tanpa gambar). Koordinat dunia: y makin besar = makin tinggi. */
export const W = 360;
export const H = 480;
export const PLAYER_W = 24;
export const PLAYER_H = 40;
const GRAVITY = 1500;
const JUMP_V = 720;         // tinggi lompatan ±173 px, selalu di atas jarak awan terjauh
const MOVE_V = 300;
const MAX_GAP = 122;
export const STAR_POINTS = 50;

export type CloudKind = "normal" | "moving" | "fragile";
export type Cloud = { x: number; y: number; w: number; kind: CloudKind; vx: number; squash: number; gone: number };
export type Star = { x: number; y: number; taken: boolean };
/** dir = arah tombol (-1/0/1); target = posisi jari/kursor, null bila tidak dipakai */
export type Input = { dir: number; target: number | null };
export type Game = {
  x: number; y: number; vx: number; vy: number; face: 1 | -1; t: number;
  cam: number; top: number; stars: number; clouds: Cloud[]; starList: Star[];
  nextY: number; lastKind: CloudKind; over: boolean;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const difficulty = (y: number) => Math.min(1, y / 5000);
export const score = (g: Game) => Math.floor(g.top / 10) + g.stars * STAR_POINTS;

export function createGame(): Game {
  const g: Game = {
    x: W / 2, y: 44, vx: 0, vy: JUMP_V, face: 1, t: 0, cam: 0, top: 0, stars: 0,
    clouds: [{ x: W / 2, y: 44, w: 170, kind: "normal", vx: 0, squash: 0, gone: 0 }],
    starList: [], nextY: 110, lastKind: "normal", over: false,
  };
  spawn(g);
  return g;
}

function spawn(g: Game) {
  while (g.nextY < g.cam + H + 80) {
    const d = difficulty(g.nextY);
    const r = Math.random();
    // awan rapuh tidak pernah berurutan agar selalu ada pijakan untuk mencoba lagi
    const kind: CloudKind =
      g.nextY > 700 && g.lastKind !== "fragile" && r < 0.12 + d * 0.2 ? "fragile"
      : g.nextY > 400 && r > 0.88 - d * 0.3 ? "moving" : "normal";
    const w = lerp(88, 60, d);
    const x = w / 2 + 6 + Math.random() * (W - w - 12);
    const vx = kind === "moving" ? (Math.random() < 0.5 ? -1 : 1) * lerp(45, 95, d) : 0;
    g.clouds.push({ x, y: g.nextY, w, kind, vx, squash: 0, gone: 0 });
    if (g.nextY > 250 && Math.random() < 0.2) g.starList.push({ x: Math.min(W - 20, Math.max(20, x + (Math.random() - 0.5) * 90)), y: g.nextY + 58, taken: false });
    g.lastKind = kind;
    g.nextY += lerp(62, 96, d) + Math.random() * (MAX_GAP - 96);
  }
}

/** Jarak mendatar terpendek, karena pemain bisa menembus tepi kiri dan kanan. */
const wrapDist = (from: number, to: number) => ((to - from + W * 1.5) % W) - W / 2;

export function step(g: Game, dt: number, input: Input) {
  if (g.over) return;
  g.t += dt;

  let want = input.dir * MOVE_V;
  if (!input.dir && input.target !== null) {
    const d = input.target - g.x;
    want = Math.max(-MOVE_V, Math.min(MOVE_V, d * 9));
  }
  g.vx += (want - g.vx) * Math.min(1, dt * 14);
  if (Math.abs(g.vx) > 20) g.face = g.vx > 0 ? 1 : -1;
  g.x = (g.x + g.vx * dt + W) % W;

  const prev = g.y;
  g.vy -= GRAVITY * dt;
  g.y += g.vy * dt;

  for (const c of g.clouds) {
    c.x += c.vx * dt;
    if (c.x < c.w / 2) { c.x = c.w / 2; c.vx = Math.abs(c.vx); }
    if (c.x > W - c.w / 2) { c.x = W - c.w / 2; c.vx = -Math.abs(c.vx); }
    c.squash = Math.max(0, c.squash - dt * 4);
    if (c.gone) c.gone += dt;
    // mendarat hanya saat turun dan melewati permukaan awan
    if (!c.gone && g.vy < 0 && prev >= c.y && g.y <= c.y && Math.abs(wrapDist(c.x, g.x)) < c.w / 2 + PLAYER_W * 0.3) {
      g.y = c.y;
      g.vy = JUMP_V;
      c.squash = 1;
      if (c.kind === "fragile") c.gone = 0.001;
    }
  }
  for (const s of g.starList) {
    if (!s.taken && Math.abs(wrapDist(s.x, g.x)) < 24 && Math.abs(s.y - (g.y + PLAYER_H / 2)) < 32) { s.taken = true; g.stars++; }
  }

  g.top = Math.max(g.top, g.y - 44);
  g.cam = Math.max(g.cam, g.y - H * 0.45);
  g.clouds = g.clouds.filter((c) => c.y > g.cam - 40 && c.gone < 0.4);
  g.starList = g.starList.filter((s) => !s.taken && s.y > g.cam - 40);
  spawn(g);
  if (g.y < g.cam - PLAYER_H - 10) g.over = true;
}
