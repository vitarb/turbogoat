// TurboGoat wind / speed-FX overlay.
// Logical screen: 1280x720, y down. World scrolls LEFT as distance grows.
// Deterministic, hand-crafted geometry only: no imports, no randomness,
// no external assets, no side effects beyond drawing on the given context.

const W = 1280;
const H = 720;
const INDIGO = '#201c48';

// Integer hash -> [0, 1). Stable across runs and platforms.
function hash01(i, salt) {
  let n = (Math.imul(i + 1, 374761393) + Math.imul(salt + 1, 668265263)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function wrap(v, m) {
  return ((v % m) + m) % m;
}

function seg(c, x1, y1, x2, y2, w) {
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

export function drawWind(c, d, t, turbo) {
  if (!c) return;
  // Distance is authoritative; fall back to time at the normal scroll rate.
  const dist = Number.isFinite(d) ? d : Number.isFinite(t) ? t * 440 : 0;

  c.save();
  try {
    c.lineCap = 'round';
    c.lineJoin = 'round';

    if (!turbo) {
      // Normal speed: sparse, subtle, tiny windblown-snow streaks.
      // Head at the left, tail trailing up-right; all drift left with d.
      const SPAN = W + 120;
      for (let i = 0; i < 16; i++) {
        const y = 28 + hash01(i, 11) * 664;
        const len = 11 + hash01(i, 12) * 22;
        const x = wrap(hash01(i, 13) * SPAN - dist * (0.95 + hash01(i, 14) * 0.45), SPAN) - 60;
        const dy = -len * (0.08 + hash01(i, 15) * 0.12);

        c.globalAlpha = 0.16 + hash01(i, 16) * 0.22;
        c.strokeStyle = '#ffffff';
        seg(c, x, y, x + len, y + dy, 1 + hash01(i, 17) * 0.7);

        if (i % 4 === 0) {
          c.globalAlpha = 0.45 + hash01(i, 18) * 0.2;
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(x, y, 1.3, 0, Math.PI * 2);
          c.fill();
        }
      }
      return;
    }

    // Turbo: faint cyan washes hugging only the top/bottom edges.
    if (typeof c.createLinearGradient === 'function') {
      let g = c.createLinearGradient(0, 0, 0, 132);
      g.addColorStop(0, 'rgba(174,252,255,0.16)');
      g.addColorStop(1, 'rgba(174,252,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, 132);

      g = c.createLinearGradient(0, H - 132, 0, H);
      g.addColorStop(0, 'rgba(174,252,255,0)');
      g.addColorStop(1, 'rgba(174,252,255,0.16)');
      c.fillStyle = g;
      c.fillRect(0, H - 132, W, 132);
    }

    // Perimeter-only anime speed lines rushing left. Full-width bands
    // live above/below the play area; side bands are capped so their
    // segments never enter the central safe zone (x 360..920, y 220..500).
    const bands = [
      { n: 13, y0: 20, y1: 130, x0: -180, span: W + 360, len0: 72, len1: 330, w0: 2.0, w1: 5.4, s0: 1.7, s1: 2.75, cap: Infinity },
      { n: 13, y0: 590, y1: 702, x0: -180, span: W + 360, len0: 72, len1: 330, w0: 2.0, w1: 5.4, s0: 1.7, s1: 2.75, cap: Infinity },
      { n: 5, y0: 168, y1: 552, x0: 16, span: 300, len0: 34, len1: 76, w0: 2.0, w1: 3.6, s0: 2.2, s1: 3.1, cap: 356 },
      { n: 5, y0: 168, y1: 552, x0: 948, span: 280, len0: 34, len1: 76, w0: 2.0, w1: 3.6, s0: 2.2, s1: 3.1, cap: 1272 },
    ];

    let idx = 0;
    for (const b of bands) {
      for (let k = 0; k < b.n; k++, idx++) {
        const y = b.y0 + hash01(idx, 21) * (b.y1 - b.y0);
        let len = b.len0 + hash01(idx, 22) * (b.len1 - b.len0);
        const x = b.x0 + wrap(hash01(idx, 23) * b.span - dist * (b.s0 + hash01(idx, 24) * (b.s1 - b.s0)), b.span);
        if (x + len > b.cap) len = b.cap - x;
        if (len < 14) continue;

        const w = b.w0 + hash01(idx, 25) * (b.w1 - b.w0);
        const r = hash01(idx, 26);
        const color = r < 0.52 ? '#ffffff' : r < 0.78 ? '#6ff7ff' : r < 0.92 ? '#35e8ff' : '#aefcff';
        const dy = -len * 0.07;

        // Bold poster outline under the longest hero lines only.
        if (idx % 4 === 0) {
          c.globalAlpha = 0.38;
          c.strokeStyle = INDIGO;
          seg(c, x, y + 2.5, x + len, y + dy + 2.5, w + 2.6);
        }
        c.globalAlpha = 0.55 + hash01(idx, 27) * 0.45;
        c.strokeStyle = color;
        seg(c, x, y, x + len, y + dy, w);
      }
    }
  } finally {
    c.restore();
  }
}
