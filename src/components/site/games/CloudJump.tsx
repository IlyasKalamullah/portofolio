"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "../Lang";
import { Play, RotateCcw, Star as StarIcon, Trophy } from "lucide-react";
import { useBest } from "./useBest";
import type { GameEvents } from "./Leaderboard";
import { Overlay, StartButton, Stat } from "./BugSmasher";
import { H, W, PLAYER_H, createGame, score, step, type Cloud, type Game } from "./cloudRules";

type RGB = [number, number, number];
/** Langit [atas, tengah, bawah] berubah sesuai ketinggian: sore → senja → malam. */
const SKY: { at: number; colors: [RGB, RGB, RGB]; cloud: RGB }[] = [
  { at: 0, colors: [[96, 84, 112], [214, 132, 98], [250, 190, 118]], cloud: [255, 232, 206] },
  { at: 1200, colors: [[44, 38, 78], [126, 72, 104], [226, 126, 92]], cloud: [246, 204, 190] },
  { at: 3200, colors: [[10, 12, 32], [24, 26, 60], [58, 48, 96]], cloud: [186, 188, 222] },
];
const NIGHT = Array.from({ length: 46 }, (_, i) => ({ x: (i * 137.5) % W, y: (i * 83.7) % H, r: 0.6 + (i % 3) * 0.4 }));
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
const css = (c: RGB, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export function CloudJump({ onStart, onEnd }: GameEvents) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const t = useT().games;
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [hud, setHud] = useState({ score: 0, stars: 0 });
  const [best, submitBest] = useBest("game-cloud-jump-best");
  const [newBest, setNewBest] = useState(false);
  const s = useRef({ game: null as Game | null, playing: false, inView: true, last: 0, raf: 0, left: false, right: false, target: null as number | null });

  const draw = useCallback(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx && s.current.game) render(ctx, s.current.game);
  }, []);

  const loop = useCallback((now: number) => {
    const st = s.current, g = st.game;
    if (!g || !st.playing || !st.inView || document.hidden) return;
    const dt = Math.min(0.034, (now - (st.last || now)) / 1000);
    st.last = now;
    step(g, dt, { dir: Number(st.right) - Number(st.left), target: st.target });
    draw();
    const next = { score: score(g), stars: g.stars };
    setHud((h) => (h.score === next.score && h.stars === next.stars ? h : next));
    if (g.over) {
      st.playing = false;
      setNewBest(submitBest(next.score));
      setPhase("over");
      onEnd(next.score);
      return;
    }
    st.raf = requestAnimationFrame(loop);
  }, [draw, submitBest, onEnd]);

  const run = useCallback(() => {
    const st = s.current;
    cancelAnimationFrame(st.raf);
    st.last = 0;
    if (st.playing) st.raf = requestAnimationFrame(loop);
  }, [loop]);

  const start = useCallback(() => {
    Object.assign(s.current, { game: createGame(), playing: true, left: false, right: false, target: null });
    setHud({ score: 0, stars: 0 });
    setNewBest(false);
    setPhase("playing");
    onStart();
    box.current?.focus({ preventScroll: true });
    run();
  }, [run, onStart]);

  // ukuran canvas mengikuti kotak game (tajam di layar retina)
  useEffect(() => {
    const c = canvas.current, b = box.current;
    if (!c || !b) return;
    s.current.game ??= createGame();
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(b.clientWidth * dpr);
      c.height = Math.round(b.clientHeight * dpr);
      c.getContext("2d")?.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(b);
    return () => ro.disconnect();
  }, [draw]);

  // jeda otomatis saat game tidak terlihat / pindah tab
  useEffect(() => {
    const st = s.current;
    const io = new IntersectionObserver(([e]) => { st.inView = e.isIntersecting; run(); }, { threshold: 0.2 });
    if (box.current) io.observe(box.current);
    document.addEventListener("visibilitychange", run);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", run); cancelAnimationFrame(st.raf); };
  }, [run]);

  const onKey = (e: React.KeyboardEvent, down: boolean) => {
    const st = s.current;
    const side = ["ArrowLeft", "KeyA"].includes(e.code) ? "left" : ["ArrowRight", "KeyD"].includes(e.code) ? "right" : null;
    if (side && st.playing) {
      e.preventDefault();
      st[side] = down;
      st.target = null;
    } else if (down && e.target === e.currentTarget && (e.code === "Space" || e.code === "Enter")) {
      e.preventDefault(); // cegah halaman ikut ter-scroll
      if (!st.playing && !e.repeat) start();
    }
  };
  const aim = (e: React.PointerEvent) => {
    const b = box.current;
    if (!b || !s.current.playing) return;
    const r = b.getBoundingClientRect();
    s.current.target = Math.max(0, Math.min(W, ((e.clientX - r.left) / r.width) * W));
  };
  const release = () => { s.current.target = null; };

  return (
    <div className="mx-auto w-full max-w-md select-none">
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        <Stat label={t.score} value={hud.score} accent />
        <Stat label={t.cloud.stars} value={hud.stars} icon={<StarIcon size={12} />} />
        <Stat label={t.best} value={best} icon={<Trophy size={12} />} />
      </div>
      <div
        ref={box}
        tabIndex={0}
        role="application"
        aria-label={t.cloud.aria}
        onKeyDown={(e) => onKey(e, true)}
        onKeyUp={(e) => onKey(e, false)}
        onBlur={() => { s.current.left = s.current.right = false; }}
        onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("button")) aim(e); }}
        onPointerMove={aim}
        onPointerUp={(e) => { if (e.pointerType !== "mouse") release(); }}
        onPointerLeave={release}
        onPointerCancel={release}
        className="relative mx-auto aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        style={{ width: "min(100%, clamp(270px, 62svh, 360px))", touchAction: phase === "playing" ? "none" : "manipulation" }}
      >
        <canvas ref={canvas} className="block h-full w-full" />
        {phase !== "playing" && (
          <Overlay>
            {phase === "idle" ? (
              <>
                <p className="font-display text-2xl font-bold">Cloud Jump ☁️</p>
                <p className="mt-2 max-w-xs text-sm text-zinc-300">{t.cloud.how[0]} <b className="text-accent">{t.cloud.how[1]}</b> {t.cloud.how[2]}</p>
                <p className="mt-2 text-xs text-zinc-400">{t.cloud.tip}</p>
                <StartButton onClick={start}><Play size={16} /> {t.start}</StartButton>
              </>
            ) : (
              <>
                <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">{t.cloud.over}</p>
                <p className="mt-1 font-display text-5xl font-bold text-accent">{hud.score}</p>
                {newBest && hud.score > 0 && <p className="mt-1 animate-pop text-sm font-semibold text-accent">🏆 {t.record}</p>}
                <p className="mt-2 text-sm text-zinc-400">⭐ {hud.stars} {t.cloud.got}</p>
                <StartButton onClick={start}><RotateCcw size={16} /> {t.again}</StartButton>
              </>
            )}
          </Overlay>
        )}
      </div>
    </div>
  );
}

// ---------- Gambar ----------
function render(ctx: CanvasRenderingContext2D, g: Game) {
  const i = g.cam >= SKY[1].at ? 1 : 0;
  const k = Math.min(1, (g.cam - SKY[i].at) / (SKY[i + 1].at - SKY[i].at));
  const sky = SKY[i].colors.map((c, n) => mix(c, SKY[i + 1].colors[n], k));
  const cloud = mix(SKY[i].cloud, SKY[i + 1].cloud, k);
  const night = Math.max(0, Math.min(1, (g.cam - 900) / 1800));

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  sky.forEach((c, n) => grad.addColorStop(n / 2, css(c)));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (night > 0) {
    ctx.fillStyle = "#fff";
    for (const n of NIGHT) {
      ctx.globalAlpha = night * (0.45 + 0.4 * Math.sin(g.t * 2 + n.x));
      ctx.beginPath(); ctx.arc(n.x, (n.y + g.cam * 0.04) % H, n.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // matahari tenggelam saat pemain naik
  const sunY = H * 0.72 + g.cam * 0.12;
  if (sunY < H + 120) {
    const sun = ctx.createRadialGradient(262, sunY, 0, 262, sunY, 120);
    sun.addColorStop(0, "rgba(255,240,200,.95)"); sun.addColorStop(0.22, "rgba(255,226,160,.9)");
    sun.addColorStop(0.27, "rgba(255,205,130,.35)"); sun.addColorStop(1, "rgba(255,190,110,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(142, sunY - 120, 240, 240);
  }
  // awan latar yang jauh, hanya hiasan
  for (let n = 0; n < 4; n++) {
    const y = ((n * 150 + g.cam * 0.25) % (H + 120)) - 60;
    puff(ctx, (n * 131 + 40) % W, y, 130, css(cloud, 0.1));
  }

  const sy = (y: number) => H - (y - g.cam);
  for (const c of g.clouds) drawCloud(ctx, c, sy(c.y), cloud);
  for (const st of g.starList) drawStar(ctx, st.x, sy(st.y) + Math.sin(g.t * 4 + st.x) * 3, 10);
  // digambar dua kali di dekat tepi agar mulus saat menembus layar
  for (const off of [0, g.x < 30 ? W : g.x > W - 30 ? -W : null]) if (off !== null) drawPlayer(ctx, g, g.x + off, sy(g.y));
}

function puff(ctx: CanvasRenderingContext2D, x: number, top: number, w: number, fill: string) {
  const h = w * 0.28;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, top + h * 0.25, w, h * 0.75, h * 0.375);
  ctx.ellipse(x - w * 0.18, top + h * 0.45, w * 0.19, h * 0.5, 0, 0, Math.PI * 2);
  ctx.closePath();
  ctx.ellipse(x + w * 0.14, top + h * 0.4, w * 0.23, h * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx: CanvasRenderingContext2D, c: Cloud, y: number, tint: RGB) {
  const fragile = c.kind === "fragile";
  ctx.save();
  ctx.globalAlpha = c.gone ? Math.max(0, 1 - c.gone / 0.4) : 1;
  ctx.translate(c.x, y + c.squash * 5 + c.gone * 60);
  ctx.scale(1 + c.squash * 0.08, 1 - c.squash * 0.18);
  const base: RGB = fragile ? mix(tint, [92, 92, 116], 0.72) : tint;
  puff(ctx, 0, 3, c.w, css(mix(base, [120, 70, 90], 0.35)));
  puff(ctx, 0, -1, c.w * 0.96, css(base));
  if (fragile) { // retakan: penanda selain warna
    ctx.strokeStyle = "rgba(20,18,34,.7)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4, 1); ctx.lineTo(2, 7); ctx.lineTo(-3, 11); ctx.lineTo(3, 17); ctx.stroke();
  } else if (c.kind === "moving") { // panah kecil: awan ini bergeser
    ctx.fillStyle = "rgba(90,48,56,.6)";
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 13, 10); ctx.lineTo(d * 6, 6); ctx.lineTo(d * 6, 14); ctx.fill(); }
  }
  ctx.restore();
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.shadowColor = "#ffd97a"; ctx.shadowBlur = 14;
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Tokoh yang sama dengan hero: rambut gelap, sweter hijau zaitun, membawa laptop. */
function drawPlayer(ctx: CanvasRenderingContext2D, g: Game, x: number, foot: number) {
  const up = g.vy > 0;
  ctx.save();
  ctx.translate(x, foot);
  ctx.scale(g.face, 1);
  ctx.rotate(Math.max(-0.16, Math.min(0.16, Math.abs(g.vx) / 1800)));
  const box = (c: string, bx: number, by: number, w: number, h: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(bx, by, w, h, r); ctx.fill(); };
  // kaki: menekuk saat naik, lurus saat turun
  const leg = up ? 8 : 12;
  box("#56698f", -8, -12, 6, leg, 2); box("#56698f", 2, -12, 6, up ? leg - 2 : leg, 2);
  box("#f3ead9", -9, -14 + leg, 8, 3, 1.5); box("#f3ead9", 2, -14 + leg - (up ? 2 : 0), 8, 3, 1.5);
  box("#7d8450", -10, -28, 20, 18, 6);                    // sweter
  box("#e0a880", -7, -PLAYER_H, 14, 14, 5);               // kepala
  box("#2a1d1a", -8, -PLAYER_H - 2, 15, 7, 4); box("#2a1d1a", -8, -PLAYER_H, 5, 9, 2); // rambut
  box("#2a1d1a", 3, -PLAYER_H + 7, 2, 2.5, 1);            // mata
  box("#d9dce4", 7, -26, 3, 11, 1); box("#aeb3c0", 1, -17, 9, 2.5, 1); // laptop
  box("#6c7344", -2, up ? -25 : -22, 9, 5, 2.5);          // lengan
  ctx.restore();
}
