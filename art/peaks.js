// TurboGoat — scenic Alps backdrop.
// drawPeaks(c, d, t): c = CanvasRenderingContext2D, 1280x720 (y down),
// d = total distance in px (world moves LEFT), t = seconds.
// Both ranges share the d*0.13 parallax tile (1280 px wide), so the
// backdrop repeats seamlessly. Deterministic, no imports / assets.

const W = 1280;
const H = 720;
const INK = '#201c48';
const GOLD = '#ffda42';
const CORAL = '#ff485c';

// Ridge polylines: first/last points are the same valley (x=0 / x=1280),
// which is what makes each tile wrap without a seam.
// Peak tops (the interior points) all lie in y 205..390.
const DISTANT = [
  [0, 452], [88, 298], [178, 412], [278, 262], [378, 428], [478, 328],
  [568, 442], [688, 232], [798, 418], [898, 312], [1008, 438],
  [1118, 278], [1208, 428], [1280, 452],
];
const MAIN = [
  [0, 498], [112, 308], [212, 468], [332, 205], [458, 448], [578, 252],
  [698, 482], [818, 282], [948, 458], [1068, 224], [1178, 448], [1280, 498],
];

const lerp = (a, b, f) => a + (b - a) * f;
const at = (p, q, f) => [lerp(p[0], q[0], f), lerp(p[1], q[1], f)];
const mod = (n, m) => ((n % m) + m) % m;

function poly(c, pts, fill, strokeW) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (strokeW) { c.strokeStyle = INK; c.lineWidth = strokeW; c.stroke(); }
}

function line(c, a, b, style, w) {
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.strokeStyle = style;
  c.lineWidth = w;
  c.stroke();
}

// One mountain in a ridge: three angular facets meeting at an interior
// point, a sunlit tip facet, crevice lines, and a jagged snow cap.
function mountain(c, ox, L, P, R, pal, main, pulse) {
  const I = [(L[0] + R[0]) / 2, P[1] + (Math.max(L[1], R[1]) - P[1]) * 0.48];

  poly(c, [[ox + L[0], L[1]], [ox + P[0], P[1]], [ox + I[0], I[1]]], pal.left);
  poly(c, [[ox + P[0], P[1]], [ox + R[0], R[1]], [ox + I[0], I[1]]], pal.right);
  poly(c, [[ox + L[0], L[1]], [ox + I[0], I[1]], [ox + R[0], R[1]]], pal.base);

  // Crevices: faint indigo cuts from the facet junction up each slope.
  const soft = main ? 'rgba(32,28,72,0.45)' : 'rgba(32,28,72,0.30)';
  line(c, [ox + I[0], I[1]], [ox + at(L, P, 0.35)[0], at(L, P, 0.35)[1]], soft, 1.6);
  line(c, [ox + I[0], I[1]], [ox + at(P, R, 0.35)[0], at(P, R, 0.35)[1]], soft, 1.6);
  line(c, [ox + P[0], P[1]], [ox + I[0], I[1]], INK, main ? 2.4 : 1.8);

  if (main) {
    // Sunlit tip facet: gold / coral / pink, cycling deterministically.
    const tip = (P[0] + R[0]) % 3 === 0 ? GOLD : (P[0] + R[0]) % 3 === 1 ? CORAL : '#ffb3c6';
    c.globalAlpha = 0.85 + 0.15 * pulse;
    poly(c, [
      [ox + P[0], P[1]],
      [ox + at(P, R, 0.28)[0], at(P, R, 0.28)[1]],
      [ox + at(P, I, 0.42)[0], at(P, I, 0.42)[1]],
    ], tip, 1.4);
    c.globalAlpha = 1;
  }

  // Snow cap: from a point down each slope, with a jagged dripping edge.
  const a = at(P, L, main ? 0.24 : 0.19);
  const b = at(P, R, main ? 0.21 : 0.17);
  const edge = [];
  const drops = main ? [16, 5, 14] : [11, 4, 10];
  for (let k = 1; k <= 3; k++) {
    const q = at(a, b, k / 4);
    edge.push([q[0], q[1] + drops[k - 1]]);
  }
  poly(c, [
    [ox + a[0], a[1]], [ox + P[0], P[1]], [ox + b[0], b[1]],
    [ox + edge[2][0], edge[2][1]], [ox + edge[1][0], edge[1][1]], [ox + edge[0][0], edge[0][1]],
  ], '#fff8ee', main ? 2.2 : 1.8);
  line(c, [ox + P[0], P[1]], [ox + edge[1][0], edge[1][1]], '#f28fb0', 1.6);
}

function range(c, pts, pal, main, off, t) {
  for (let copy = 0; copy < 2; copy++) {
    const ox = -off + copy * W;
    // Silhouette filled all the way to the bottom of the screen.
    const silhouette = pts.map(([x, y]) => [ox + x, y]);
    silhouette.push([ox + W, H], [ox, H]);
    poly(c, silhouette, pal.base, main ? 3 : 2);
    for (let i = 1; i < pts.length - 1; i += 2) {
      mountain(c, ox, pts[i - 1], pts[i], pts[i + 1], pal, main,
        Math.sin((t || 0) * 1.4 + i * 1.7));
    }
  }
}

export function drawPeaks(c, d, t) {

  const dist = d;
  const off = mod(dist * 0.13, W);
  c.save();
  try {
    c.lineJoin = 'miter';
    c.lineCap = 'round';
    // Pale distant range, then the darker main range in front of it.
    range(c, DISTANT, {
      base: '#c8b4e8', left: '#a28bd8', right: '#e6d5f8',
    }, false, off, t);
    range(c, MAIN, {
      base: '#372a66', left: '#4b3886', right: '#b47fb0',
    }, true, off, t);
  } finally {
    c.restore();
  }
}
