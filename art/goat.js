// TurboGoat — chunky white mountain goat mascot.
// Local coords: centre (0,0), y down, faces right. No scene, no rocket.
// Deterministic; no imports, no random, no external assets.

const INK = '#201c48';
const CORAL = '#ff485c';
const CORAL_DK = '#e82e45';
const GOLD = '#ffda42';
const TAN = '#eec27a';
const TAN_DK = '#c98f4a';
const WHITE = '#fffaf2';
const CREAM = '#fff3d6';
const PINK = '#ff7ea6';
const LAV = '#dbe7ff';

function ell(c, x, y, rx, ry, rot) {
  c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
}

function fillStroke(c, fill, draw, lw) {
  c.beginPath();
  draw();
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = lw || 4;
  c.strokeStyle = INK;
  c.stroke();
}

function fillOnly(c, fill, draw) {
  c.beginPath();
  draw();
  c.fillStyle = fill;
  c.fill();
}

function fillEll(c, fill, x, y, rx, ry, rot) {
  fillStroke(c, fill, () => ell(c, x, y, rx, ry, rot));
}

function fillOnlyEll(c, fill, x, y, rx, ry, rot) {
  fillOnly(c, fill, () => ell(c, x, y, rx, ry, rot));
}

function poly(c, fill, pts) {
  fillStroke(c, fill, () => {
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  });
}

function line(c, x1, y1, x2, y2, w, color) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineWidth = w || 3;
  c.strokeStyle = color || INK;
  c.stroke();
}

// One kicking leg: hip (x,16) -> knee -> hoof. dir: +1 front, -1 rear.
function leg(c, x, phase, near, dir, lift, turbo) {
  const swing = Math.sin(phase) * (turbo ? 11 : 9);
  const tuck = lift ? 4 : Math.max(0, Math.sin(phase + Math.PI / 2)) * 4;
  const footX = x + swing;
  const footY = 40 - tuck - (lift ? 1 : 0);
  const kneeX = (x + footX) / 2 + dir * 4;
  const fill = near ? WHITE : '#eae1f6';
  fillStroke(c, fill, () => {
    c.moveTo(x - 6.5, 15);
    c.lineTo(x + 6.5, 15);
    c.lineTo(kneeX + 5, 30);
    c.lineTo(footX + 5, footY - 4);
    c.lineTo(footX - 5, footY - 4);
    c.lineTo(kneeX - 5, 30);
    c.closePath();
  });
  fillEll(c, INK, footX, footY - 1.5, 7, 4.5);
  line(c, footX + 2, footY - 5, footX + 2, footY - 1.5, 2, GOLD);
}

// Huge curved ridged horn: a tapered band sampled along a quadratic
// centreline (base -> ctrl -> tip), so it stays thick and crescent-shaped.
function quadPt(p, q, r, t) {
  const u = 1 - t;
  return [u * u * p[0] + 2 * u * t * q[0] + t * t * r[0],
          u * u * p[1] + 2 * u * t * q[1] + t * t * r[1]];
}
function horn(c, base, ctrl, tip, w0, fill, ridgeTs) {
  const N = 14, L = [], R = [];
  const frame = (t) => {
    const p = quadPt(base, ctrl, tip, t);
    let dx = 2 * (1 - t) * (ctrl[0] - base[0]) + 2 * t * (tip[0] - ctrl[0]);
    let dy = 2 * (1 - t) * (ctrl[1] - base[1]) + 2 * t * (tip[1] - ctrl[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const half = (w0 * Math.pow(1 - t, 0.8) + 1.5) / 2;
    return { p, nx, ny, half };
  };
  for (let i = 0; i <= N; i++) {
    const f = frame(i / N);
    L.push([f.p[0] + f.nx * f.half, f.p[1] + f.ny * f.half]);
    R.push([f.p[0] - f.nx * f.half, f.p[1] - f.ny * f.half]);
  }
  fillStroke(c, fill, () => {
    c.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]);
    c.lineTo(tip[0], tip[1]);
    for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
    c.closePath();
  });
  for (const t of ridgeTs) {
    const f = frame(t);
    line(c, f.p[0] - f.nx * f.half, f.p[1] - f.ny * f.half,
         f.p[0] + f.nx * f.half, f.p[1] + f.ny * f.half, 2.5);
  }
}

// Wavy scarf ribbon flying left from the neck, tip at x = -63.
function ribbon(c, baseY, thick, phase, turbo, fill, x0, steps, step, wobble) {
  const amp = turbo ? 5.5 : 3.8;
  const top = [];
  const bot = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 - i * step;
    const cy = baseY + Math.sin(phase * 0.7 - i * 0.72 + wobble) * amp;
    top.push([x, cy - thick / 2]);
    bot.push([x, cy + thick / 2]);
  }
  fillStroke(c, fill, () => {
    c.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i < top.length; i++) c.lineTo(top[i][0], top[i][1]);
    for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
    c.closePath();
  });
}

export function drawGoat(c, time, lift, turbo) {
  const speed = turbo ? 1.35 : 1;
  const run = time * 18 * speed;
  const bob = Math.sin(run) * 0.9 - (lift ? 1.2 : 0);
  const wag = Math.sin(run * 0.5) * 3;

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.translate(0, bob);

  // Far horn (behind head, darker).
  horn(c, [8, -33], [-13, -53], [-21, -61], 16, TAN_DK, [0.35, 0.55, 0.75]);

  // Far ear.
  fillEll(c, '#eae1f6', 11, -31, 10, 5, -0.55);

  // Far legs (diagonal trot).
  leg(c, -34, run, false, -1, lift, turbo);
  leg(c, 12, run + Math.PI / 2, false, 1, lift, turbo);

  // Tail tuft wagging at the rear.
  poly(c, WHITE, [[-46, -22], [-58, -26 + wag], [-54, -16 + wag], [-59, -9 + wag],
    [-49, -5], [-45, -13]]);

  // Body, centred (-12, 0). Flank at (-28, -6) kept clean for the rocket.
  fillEll(c, WHITE, -12, 0, 37, 27);
  fillOnlyEll(c, '#f0e6ff', -10, 11, 27, 14); // soft belly shade
  fillOnlyEll(c, '#f0e6ff', -34, -10, 10, 8); // rear shade
  // Chest fluff.
  poly(c, CREAM, [[23, 5], [32, 11], [25, 15], [30, 21], [22, 19], [17, 12]]);

  // Near legs.
  leg(c, -26, run + Math.PI, true, -1, lift, turbo);
  leg(c, 20, run + Math.PI * 1.5, true, 1, lift, turbo);

  // Scarf flying left, in front of the body.
  ribbon(c, -28, 8, run, turbo, CORAL_DK, 14, 8, 9.625, 0);
  ribbon(c, -16, 10, run, turbo, CORAL, 14, 8, 9.625, 0.9);
  ribbon(c, -21, 3.5, run, turbo, GOLD, 10, 4, 12, 0.45);

  // Near horn (huge, ridged, tan).
  horn(c, [14, -31], [-16, -50], [-27, -61], 19, TAN, [0.32, 0.52, 0.72]);

  // Head, centred (28, -16).
  fillEll(c, WHITE, 28, -16, 20, 17);
  // Cheek fur.
  poly(c, WHITE, [[15, -2], [21, 4], [15, 7], [20, 12], [13, 11]]);

  // Near ear under the horn.
  fillEll(c, WHITE, 17, -31, 11, 5.5, -0.5);
  fillOnlyEll(c, TAN, 17, -31, 6, 2.8, -0.5);

  // Muzzle, mouth, pink nose.
  fillEll(c, '#ffbf8f', 47, -6, 14, 11);
  line(c, 48, 1, 56, 0, 2.5);
  fillEll(c, PINK, 58, -11, 7, 5);
  fillOnly(c, INK, () => { c.beginPath(); c.arc(59, -11, 1.8, 0, Math.PI * 2); });
  // Beard with a gold tip.
  poly(c, WHITE, [[38, -2], [50, -2], [54, 4], [48, 6], [50, 12], [42, 10], [40, 16], [36, 8], [32, 10], [32, 2]]);
  poly(c, GOLD, [[38, 13], [42, 13], [40, 16]]);

  // Wraparound coral racing goggles.
  poly(c, CORAL, [[6, -28], [54, -25], [54, -18], [6, -20]]);
  fillEll(c, LAV, 37, -22, 14, 10);
  // Determined eye behind the lens.
  fillOnly(c, INK, () => { c.beginPath(); c.arc(38, -22, 4.6, 0, Math.PI * 2); });
  fillOnly(c, '#ffffff', () => { c.beginPath(); c.arc(39.5, -23.6, 1.6, 0, Math.PI * 2); });
  // Lens shine.
  c.save();
  c.globalAlpha = 0.75;
  fillOnly(c, '#ffffff', () => {
    c.moveTo(30, -29); c.lineTo(34, -29); c.lineTo(30, -17); c.lineTo(27, -17);
    c.closePath();
  });
  c.restore();
  c.globalAlpha = 1;
  // Determined brow + angled upper lid.
  line(c, 27, -31, 46, -28, 4);
  line(c, 28, -27.5, 44, -25.5, 2.5);

  // Scarf wrap at the neck: a horizontal band, not a disc.
  poly(c, CORAL, [[5, -25], [24, -23], [24, -14], [5, -15]]);
  line(c, 6, -21, 23, -20, 3, GOLD);

  c.restore();
}
