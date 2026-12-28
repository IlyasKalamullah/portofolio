import {
  siAndroid, siBootstrap, siClaude, siClaudecode, siCss, siDart, siDocker, siExpress, siFigma, siFirebase, siFlutter, siGit, siGithub, siGo,
  siHtml5, siJavascript, siKotlin, siLaravel, siLinux, siMongodb, siMysql, siNextdotjs, siNodedotjs, siPhp, siPostgresql, siPostman, siPrisma,
  siPython, siReact, siRedis, siSass, siSupabase, siTailwindcss, siTypescript, siVercel, siVite, siVuedotjs,
} from "simple-icons";

const icons = [
  siAndroid, siBootstrap, siClaude, siClaudecode, siCss, siDart, siDocker, siExpress, siFigma, siFirebase, siFlutter, siGit, siGithub, siGo,
  siHtml5, siJavascript, siKotlin, siLaravel, siLinux, siMongodb, siMysql, siNextdotjs, siNodedotjs, siPhp, siPostgresql, siPostman, siPrisma,
  siPython, siReact, siRedis, siSass, siSupabase, siTailwindcss, siTypescript, siVercel, siVite, siVuedotjs,
];

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "");
const byName = new Map(icons.map((i) => [key(i.title), i]));
// nama lain yang umum dipakai
const alias: Record<string, string> = {
  claudeai: "claude", reactjs: "react", reactnative: "react", next: "nextjs", node: "nodejs", vue: "vuejs", tailwind: "tailwindcss",
  postgres: "postgresql", html: "html5", css3: "css", js: "javascript", ts: "typescript", golang: "go", expressjs: "express",
};

const CREAM = "#f7ead2";
// merek yang punya varian warna lebih terang untuk latar gelap
const BRIGHT: Record<string, string> = { flutter: "#54c5f8", dart: "#40b8e8" };

/** Logo dan warna merek untuk nama skill. Warna yang terlalu gelap untuk latar gelap diganti krem. */
export function skillIcon(name: string): { path: string | null; color: string } {
  const k = key(name);
  const icon = byName.get(alias[k] ?? k);
  if (!icon) return { path: null, color: "#f4a44e" };
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(icon.hex.slice(i, i + 2), 16));
  return { path: icon.path, color: BRIGHT[key(icon.title)] ?? (0.3 * r + 0.59 * g + 0.11 * b < 72 ? CREAM : `#${icon.hex}`) };
}
