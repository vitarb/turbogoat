// TurboGoat — sparse windblown sky clouds.
// Deterministic, hand-crafted vector shapes. Parallax: world scrolls left
// at d * 0.06, tiled seamlessly over 2560 px. y band: 115..330 on 1280x720.

const TILE = 2560;
const CORAL = '#ff485c';
const GOLD = '#ffda42';

// x, y, w, h, top / main / shade, accent, bob phase. Thin, elongated,
// head on the right, long flat tail streaming to the left.
const CLOUDS = [
  { x: 140,  y: 148, w: 320, h: 34, hi: '#ffe9c2', main: '#ffcf9b', shade: '#ffb27a', accent: CORAL, phase: 0.0 },
  { x: 660,  y: 238, w: 230, h: 26, hi: '#ffe6f0', main: '#ffd3e4', shade: '#ffb8d1', accent: GOLD,  phase: 1.7 },
  { x: 1130, y: 178, w: 360, h: 38, hi: '#ffe3c2', main: '#ffcdb0', shade: '#ffab9e', accent: CORAL, phase: 3.1 },
  { x: 1660, y: 298, w: 260, h: 28, hi: '#ffeef5', main: '#ffdbe9', shade: '#ffc0d8', accent: GOLD,  phase: 4.4 },
  { x: 2160, y: 128, w: 300, h: 32, hi: '#fff3c4', main: '#ffe08a', shade: '#ffc94d', accent: CORAL, phase: 5.6 },
];

function drawOne(c, x, y, w, h, cl) {
  // Rounded head tufts over a flat bottom, tapering to a windblown tail.
  c.beginPath();
  c.moveTo(x, y + h * 0.58); // tail tip
  c.bezierCurveTo(x + w * 0.20, y + h * 0.86, x + w * 0.42, y + h * 0.98, x + w * 0.66, y + h * 0.94);
  c.bezierCurveTo(x + w * 0.86, y + h * 0.90, x + w * 1.00, y + h * 0.78, x + w * 0.99, y + h * 0.58);
  c.bezierCurveTo(x + w * 0.98, y + h * 0.32, x + w * 0.88, y + h * 0.08, x + w * 0.76, y + h * 0.20);
  c.bezierCurveTo(x + w * 0.68, y + h * 0.28, x + w * 0.64, y + h * 0.04, x + w * 0.52, y + h * 0.18);
  c.bezierCurveTo(x + w * 0.42, y + h * 0.28, x + w * 0.38, y + h * 0.12, x + w * 0.28, y + h * 0.34);
  c.bezierCurveTo(x + w * 0.18, y + h * 0.46, x + w * 0.08, y + h * 0.50, x, y + h * 0.58);
  c.closePath();

  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, cl.hi);
  g.addColorStop(0.55, cl.main);
  g.addColorStop(1, cl.shade);
  c.fillStyle = g;
  c.fill();

  // One inner wind-sweep, tail to head.
  c.beginPath();
  c.moveTo(x + w * 0.12, y + h * 0.58);
  c.quadraticCurveTo(x + w * 0.52, y + h * 0.66, x + w * 0.88, y + h * 0.50);
  c.strokeStyle = cl.accent;
  c.globalAlpha = 0.55;
  c.lineWidth = 2.5;
  c.stroke();

  // Soft highlight curling over the middle tuft.
  c.beginPath();
  c.moveTo(x + w * 0.46, y + h * 0.30);
  c.quadraticCurveTo(x + w * 0.60, y + h * 0.16, x + w * 0.74, y + h * 0.28);
  c.strokeStyle = '#ffffff';
  c.globalAlpha = 0.45;
  c.lineWidth = 2;
  c.stroke();
  c.globalAlpha = 1;
}

export function drawClouds(c, d, t) {
  if (!c || typeof c.save !== 'function') return;
  const dist = typeof d === 'number' && Number.isFinite(d) ? d : 0;
  const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;
  const scroll = dist * 0.06;

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  try {
    for (const cl of CLOUDS) {
      const bob = Math.sin(time * 0.55 + cl.phase) * 2.5;
      const off = ((cl.x - scroll) % TILE + TILE) % TILE;
      // Draw the wrapped copy too so a cloud crossing either edge is seamless.
      for (const x of [off, off - TILE]) {
        if (x + cl.w < 0 || x > 1280) continue;
        drawOne(c, x, cl.y + bob, cl.w, cl.h, cl);
      }
    }
  } finally {
    c.restore();
  }
}
