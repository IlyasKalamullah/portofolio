import type { CSSProperties } from "react";

// Posisi ditulis tetap (bukan acak) supaya hasil server dan browser sama. Semua hiasan hanya memakai CSS, lihat bagian "Hiasan" di globals.css.

const FLOCK = [[0, 0, 1], [9, 26, .82], [21, 8, .9], [34, 38, .72], [47, 18, .64]]; // [kiri, atas, ukuran]

/** Kawanan burung kecil yang sesekali melintas di langit hero. */
export function Birds() {
  return (
    <div className="birds">
      {FLOCK.map(([x, y, s], i) => (
        <svg key={i} viewBox="0 0 24 12" className="bird" style={{ left: `${x * 2}%`, top: `${y}%`, "--s": s, animationDelay: `${i * -.17}s` } as CSSProperties}>
          <path d="M1 5.5C4.5 1.8 8.6 2.2 12 7c3.4-4.8 7.5-5.2 11-1.5-3.6-1.7-7.4-.9-11 4.4C8.4 4.6 4.6 3.8 1 5.5Z" />
        </svg>
      ))}
    </div>
  );
}

const FIREFLIES = [[54, 16], [61, 34], [67, 10], [72, 46], [77, 24], [81, 38], [85, 13], [89, 30], [93, 50], [96, 19], [46, 28], [36, 9], [22, 20], [9, 12]]; // [kiri, bawah] dalam %

/** Kunang-kunang di atas rumput adegan kontak. */
export function Fireflies() {
  return (
    <div className="fireflies" aria-hidden>
      {FIREFLIES.map(([x, y], i) => (
        <i key={i} style={{ left: `${x}%`, bottom: `${y}%`, "--dx": `${(i % 2 ? -1 : 1) * (18 + (i % 4) * 9)}px`, "--dy": `${-14 - (i % 3) * 12}px`, "--t": `${9 + (i % 5) * 1.7}s`, "--g": `${3.1 + (i % 4) * .8}s`, "--w": `${i * -1.9}s` } as CSSProperties} />
      ))}
    </div>
  );
}
