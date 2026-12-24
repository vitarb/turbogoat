// TurboGoat — foreground parallax pine forest.
// drawForest(c, d, t): c = CanvasRenderingContext2D, 1280x720, y down.
// d = total distance in px (~440/sec, world moves LEFT), t = seconds.
// Deterministic, self-contained, no side effects. Far: 0.35*d, near: 0.6*d.
// All silhouettes fill down to y=630; treetops stay within y 420..570.

const W = 1280, BASE = 630;
const FAR = { p: 1280, speed: 0.35, hill: '#8a76b0', tree: '#77639f', snow: '#efe9fb' };
const NEAR = { p: 1280, speed: 0.6, hill: '#2b2458', tree: '#373064', snow: '#f6f1ff' };

// [x within period, height, half-width, snow: 0 none / 1 cap / 2 cap+patches, accents: 0 none / 1 coral+gold]
const FAR_TREES = [
  [40, 110, 26, 1, 0], [128, 150, 32, 2, 0], [196, 96, 22, 0, 0],
  [310, 175, 36, 1, 0], [392, 118, 26, 0, 0], [478, 84, 20, 1, 0],
  [560, 138, 30, 2, 0], [648, 102, 24, 0, 0], [736, 168, 34, 1, 0],
  [824, 90, 21, 0, 0], [912, 142, 30, 1, 0], [1000, 108, 25, 0, 0],
  [1088, 182, 37, 2, 0], [1172, 92, 22, 1, 0],
];
const NEAR_TREES = [
  [20, 190, 40, 2, 1], [108, 120, 30, 1, 0], [176, 210, 44, 1, 1],
  [292, 150, 34, 0, 1], [380, 205, 42, 2, 1], [478, 108, 28, 1, 0],
  [552, 168, 36, 2, 1], [650, 132, 31, 0, 0], [728, 198, 42, 1, 1],
  [836, 118, 29, 0, 1], [924, 176, 38, 2, 1], [1024, 138, 32, 1, 0],
  [1112, 204, 43, 2, 1], [1204, 116, 28, 0, 0],
];
// Snow patches on hill crests: [x within period, radius]
const FAR_SNOW = [[150, 26], [560, 22], [1080, 28]];
const NEAR_SNOW = [[120, 24], [700, 28], [1180, 22]];

const TAU = Math.PI * 2;
function hillY(layer, x) {
  if (layer === FAR) return 522 + 18 * Math.sin(TAU * 2 * x / FAR.p + 0.7) + 9 * Math.sin(TAU * 5 * x / FAR.p + 2.1);
  return 582 + 16 * Math.sin(TAU * 2 * x / NEAR.p + 1.9) + 8 * Math.sin(TAU * 3 * x / NEAR.p + 0.4) + 5 * Math.sin(TAU * 7 * x / NEAR.p + 3.0);
}

// Three-tier pine: stacked hand-tuned triangles on a short trunk.
function pine(c, x, base, h, hw, color, snow, accents, idx, t, snowColor) {
  const top = base - h;
  c.fillStyle = color;
  c.beginPath();
  c.rect(x - hw * 0.14, base - h * 0.18, hw * 0.28, h * 0.18); // trunk
  // Tiers as [apexY, baseY, half-width] fractions of h; last tier ends at BASE.
  const tiers = [[0, 0.4, .64], [.22, .63, .84], [.42, .85, 1]];
  for (const [fy, by, fw] of tiers) {
    c.moveTo(x, top + fy * h);
    c.lineTo(x - hw * fw, top + by * h);
    c.lineTo(x + hw * fw, top + by * h);
    c.closePath();
  }
  c.fill();
  if (snow) {
    // Snow cap on the apex + (level 2) a patch on the middle tier.
    c.fillStyle = snowColor || FAR.snow;
    c.beginPath();
    c.moveTo(x, top);
    c.lineTo(x - hw * 0.22, top + h * 0.17);
    c.lineTo(x - hw * 0.11, top + h * 0.13);
    c.lineTo(x, top + h * 0.2);
    c.lineTo(x + hw * 0.12, top + h * 0.12);
    c.lineTo(x + hw * 0.22, top + h * 0.17);
    c.closePath(); c.fill();
    if (snow === 2) {
      c.beginPath();
      c.ellipse(x - hw * 0.28, top + h * 0.52, hw * 0.2, h * 0.045, -0.25, 0, TAU);
      c.ellipse(x + hw * 0.3, top + h * 0.56, hw * 0.17, h * 0.04, 0.25, 0, TAU);
      c.fill();
    }
  }
  if (accents) {
    // Sparse coral / gold berry-light dots on the sun side.
    const pulse = typeof t === 'number' && isFinite(t) ? 0.75 + 0.25 * Math.sin(t * 2 + idx * 1.7) : 1;
    c.globalAlpha = pulse;
    const dots = [[-0.34, 0.49, '#ff485c'], [0.34, 0.68, '#ffda42'], [0.02, 0.77, '#ff485c']];
    for (const [fx, fy, col] of dots) {
      c.fillStyle = col;
      c.beginPath(); c.arc(x + fx * hw, top + fy * h, 3, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
}

function layer(c, spec, trees, snows, off, t) {
  const start = -(((off % spec.p) + spec.p) % spec.p);
  for (let ox = start-spec.p; ox < W+45; ox += spec.p) {
    // Rolling hill, filled to BASE.
    c.fillStyle = spec.hill;
    c.beginPath();
    c.moveTo(ox, BASE);
    for (let x = 0; x <= spec.p; x += 16) c.lineTo(ox + x, hillY(spec, x));
    c.lineTo(ox + spec.p, BASE);
    c.closePath(); c.fill();
    // Snow patches hugging the crest.
    c.fillStyle = spec.snow;
    for (const [sx, r] of snows) {
      c.beginPath();
      c.ellipse(ox + sx, hillY(spec, sx) + 1, r, 4.5, 0, 0, TAU);
      c.fill();
    }
    // Trees rooted at BASE, drawn over the hill.
    trees.forEach(([tx, h, hw, snow, accents], i) => pine(c, ox + tx, BASE, h, hw, spec.tree, snow, accents, i, t, spec.snow));
  }
}

export function drawForest(c, d, t) {
  if (!c) return;
  const dist = typeof d === 'number' && isFinite(d) ? d : 0;
  c.save();
  c.lineJoin = 'round';
  layer(c, FAR, FAR_TREES, FAR_SNOW, dist * FAR.speed, t);
  layer(c, NEAR, NEAR_TREES, NEAR_SNOW, dist * NEAR.speed, t);
  c.restore();
}
