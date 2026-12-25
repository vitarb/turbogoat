// TurboGoat impact bursts — juicy, deterministic, hand-crafted vector geometry.
// Centered at (0,0); caller translates to the impact point.

const INK = '#201c48';
const CORAL = '#ff485c';
const GOLD = '#ffda42';
const RED = '#e8293f';
const ORANGE = '#ff9a3d';
const CREAM = '#fff6e8';
const PEACH = '#ffd29d';
const PINK = '#ffb3c1';
const CYAN = '#4de8ff';
const ICE = '#8ff6ff';
const ICE_D = '#6fd7f0';
const LAV = '#cdbcf0';
const DURATION = 0.6;

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// Pure integer hash -> [0,1). Stable for identical (seed, index, salt).
function rnd(seed, i, k) {
  let n = Math.imul((seed | 0) + 1, 2654435761)
    ^ Math.imul((i | 0) + 1, 40503)
    ^ Math.imul((k | 0) + 1, 1013904223);
  n = Math.imul(n ^ (n >>> 15), 2246822507);
  n ^= n >>> 13;
  n = Math.imul(n, 3266489909);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}

function poly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let j = 1; j < pts.length; j++) c.lineTo(pts[j][0], pts[j][1]);
  c.closePath();
}

function star(c, x, y, rOut, rIn, points, rot) {
  const pts = [];
  for (let j = 0; j < points * 2; j++) {
    const r = j % 2 === 0 ? rOut : rIn;
    const a = rot + j * Math.PI / points;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  poly(c, pts);
}

// Local (len along +x, wid across) shard, rotated by `rot` about (x,y).
// type: 0 triangle, 1 kite, 2 notched quad, 3 ice crystal spear.
function shard(c, x, y, len, wid, rot, type, fill, outline) {
  const ca = Math.cos(rot), sa = Math.sin(rot);
  const P = (lx, ly) => [x + lx * ca - ly * sa, y + lx * sa + ly * ca];
  let pts;
  if (type === 0) pts = [P(len, 0), P(-len * 0.55, -wid * 0.55), P(-len * 0.2, 0), P(-len * 0.55, wid * 0.55)];
  else if (type === 1) pts = [P(len, 0), P(-len * 0.15, -wid * 0.5), P(-len * 0.6, 0), P(-len * 0.15, wid * 0.5)];
  else if (type === 3) pts = [P(len, 0), P(len * 0.25, -wid * 0.42), P(-len * 0.55, -wid * 0.22), P(-len * 0.72, 0), P(-len * 0.55, wid * 0.22), P(len * 0.25, wid * 0.42)];
  else pts = [P(len, 0), P(0, -wid * 0.55), P(-len * 0.65, -wid * 0.3), P(-len * 0.35, 0), P(-len * 0.65, wid * 0.3), P(0, wid * 0.55)];
  poly(c, pts);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (outline) { c.strokeStyle = INK; c.lineWidth = Math.max(1.5, len * 0.09); c.stroke(); }
  return P;
}

function ring(c, r, style, w, alpha) {
  c.beginPath();
  c.arc(0, 0, Math.max(0.1, r), 0, Math.PI * 2);
  c.globalAlpha = alpha;
  c.strokeStyle = style;
  c.lineWidth = w;
  c.stroke();
}

function dot(c, x, y, r, style, alpha) {
  c.beginPath();
  c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  c.globalAlpha = alpha;
  c.fillStyle = style;
  c.fill();
}

export function drawBurst(c, age, type, seed) {
  const s = Math.floor(seed * 997) >>> 0;
  const drift = 130;
  const clock = age;
  const u = clamp(age / DURATION, 0, 1);
  const fade = Math.pow(1 - u, 1.2); // 1 -> 0 across the life
  const popT = clamp(age / 0.1, 0, 1);
  const pop = 1 - Math.pow(1 - popT, 3); // fast ease-out attack
  const a2 = age * age;

  c.save();
  try {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // Ballistic position helper state is computed inline per particle:
    // x = vx*age - drift*0.28*age, y = vy*age + 0.5*g*age^2.

    if (type === 'bolt') {
      ring(c, 6 + pop * 40 * (1 - 0.3 * u), GOLD, 3, fade * 0.85);
      // Gold 4-point sparkle core + white heart.
      star(c, 0, 0, 10 + pop * 22 * (1 - 0.3 * u), 4 + pop * 9, 4, 0.35 + age * 1.4);
      c.globalAlpha = fade; c.fillStyle = GOLD; c.fill();
      c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      star(c, 0, 0, 6 + pop * 11 * (1 - 0.3 * u), 2.5 + pop * 4, 4, 0.35 + age * 1.4);
      c.globalAlpha = fade; c.fillStyle = CREAM; c.fill();
      c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();

      const cols = [GOLD, CREAM, PEACH, GOLD];
      for (let i = 0; i < 12; i++) {
        const life = 0.32 + rnd(s, i, 9) * 0.26;
        if (age > life) continue;
        const a = i * 2.399963 + rnd(s, i, 1) * 0.6 - 0.3;
        const sp = 120 + rnd(s, i, 2) * 160;
        const x = Math.cos(a) * sp * age - drift * 0.28 * age;
        const y = Math.sin(a) * sp * age + 0.5 * 240 * a2;
        const tw = 0.65 + 0.35 * Math.sin(clock * 22 + i * 1.71);
        const al = fade * (1 - age / life) * tw;
        const sz = (6 + rnd(s, i, 3) * 8) * (0.7 + 0.3 * tw);
        if (i % 3 === 0) { // sparkle
          star(c, x, y, sz, sz * 0.22, 4, a);
          c.globalAlpha = al; c.fillStyle = cols[i % 4]; c.fill();
          c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
        } else if (i % 3 === 1) { // dot
          dot(c, x, y, sz * 0.45, cols[i % 4], al);
        } else { // tiny diamond shard
          shard(c, x, y, sz, sz * 0.6, a + age * 6, 1, cols[i % 4], sz > 6);
        }
      }
    } else if (type === 'hit') {
      ring(c, 12 + pop * 92 * (1 - 0.25 * u), CORAL, 5, fade * 0.9);
      ring(c, 8 + pop * 66 * (1 - 0.25 * u), INK, 3, fade * 0.7);
      // Jagged comic starburst: alternating long/short rays, seeded wobble.
      const rays = [];
      for (let j = 0; j < 32; j++) {
        const long = j % 2 === 0;
        const r = (long ? 1 : 0.55) * (36 + pop * 60) * (0.85 + rnd(s, j, 4) * 0.25) * (1 - 0.4 * u);
        const a = j * Math.PI / 16 + 0.2 + age * 0.4;
        rays.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      poly(c, rays);
      c.globalAlpha = fade; c.fillStyle = CORAL; c.fill();
      c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      const inner = rays.map(p => [p[0] * 0.55, p[1] * 0.55]);
      poly(c, inner);
      c.globalAlpha = fade; c.fillStyle = PINK; c.fill();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      // Centre: white disc with a gold star.
      dot(c, 0, 0, 13 + pop * 7, CREAM, fade);
      c.beginPath(); c.arc(0, 0, 13 + pop * 7, 0, Math.PI * 2);
      c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      star(c, 0, 0, 7 + pop * 5, 3 + pop * 2, 4, 0.4);
      c.globalAlpha = fade; c.fillStyle = GOLD; c.fill();

      // Speed lines radiating out.
      c.globalAlpha = fade * (1 - u);
      c.strokeStyle = INK; c.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const a = rnd(s, i, 5) * Math.PI * 2;
        const r0 = 60 + age * 70 + rnd(s, i, 6) * 15;
        c.beginPath();
        c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        c.lineTo(Math.cos(a) * (r0 + 24 + rnd(s, i, 7) * 24), Math.sin(a) * (r0 + 24 + rnd(s, i, 7) * 24));
        c.stroke();
      }

      const cols = [CORAL, RED, GOLD, CREAM, ORANGE];
      for (let i = 0; i < 15; i++) {
        const life = 0.36 + rnd(s, i, 8) * 0.22;
        if (age > life) continue;
        const a = rnd(s, i, 1) * Math.PI * 2;
        const sp = 240 + rnd(s, i, 2) * 280;
        const x = Math.cos(a) * sp * age - drift * 0.28 * age;
        const y = Math.sin(a) * sp * age + 0.5 * 540 * a2;
        const len = 11 + rnd(s, i, 3) * 15;
        const wid = 5 + rnd(s, i, 4) * 7;
        const rot = rnd(s, i, 5) * Math.PI * 2 + (rnd(s, i, 6) - 0.5) * 14 * age;
        shard(c, x, y, len, wid, rot, i % 3, cols[i % 5], len > 12);
      }
      for (let i = 0; i < 6; i++) {
        const a = rnd(s, i, 11) * Math.PI * 2;
        const sp = 300 + rnd(s, i, 12) * 200;
        dot(c, Math.cos(a) * sp * age - drift * 0.28 * age,
          Math.sin(a) * sp * age + 0.5 * 540 * a2, 2.5 + rnd(s, i, 13) * 2, i % 2 ? GOLD : CREAM, fade * (1 - u));
      }
    } else { // smash — huge cyan ice explosion
      ring(c, 20 + pop * 182 * (1 - 0.2 * u), CYAN, 6, fade * 0.9);
      ring(c, 14 + pop * 138 * (1 - 0.2 * u), INK, 4, fade * 0.75);
      ring(c, 10 + pop * 92 * (1 - 0.2 * u), LAV, 3, fade * 0.7);
      const rays = [];
      for (let j = 0; j < 40; j++) {
        const long = j % 2 === 0;
        const r = (long ? 1 : 0.48) * (58 + pop * 128) * (0.86 + rnd(s, j, 4) * 0.22) * (1 - 0.4 * u);
        const a = j * Math.PI / 20 - 0.15 + age * 0.3;
        rays.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      poly(c, rays);
      c.globalAlpha = fade; c.fillStyle = CYAN; c.fill();
      c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      const inner = rays.map(p => [p[0] * 0.58, p[1] * 0.58]);
      poly(c, inner);
      c.globalAlpha = fade; c.fillStyle = ICE; c.fill();
      c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      dot(c, 0, 0, 22 + pop * 14, CREAM, fade);
      c.beginPath(); c.arc(0, 0, 22 + pop * 14, 0, Math.PI * 2);
      c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      star(c, 0, 0, 12 + pop * 8, 5 + pop * 3, 4, 0.3);
      c.globalAlpha = fade; c.fillStyle = CYAN; c.fill();

      // Big faceted ice crystals (two-tone: fill + white facet line).
      for (let i = 0; i < 7; i++) {
        const life = 0.44 + rnd(s, i, 9) * 0.14;
        if (age > life) continue;
        const a = i * 2.399963 + rnd(s, i, 1) * 0.4;
        const sp = 300 + rnd(s, i, 2) * 320;
        const x = Math.cos(a) * sp * age - drift * 0.28 * age;
        const y = Math.sin(a) * sp * age + 0.5 * 320 * a2;
        const len = 34 + rnd(s, i, 3) * 42;
        const wid = 12 + rnd(s, i, 4) * 12;
        const rot = a + (rnd(s, i, 5) - 0.5) * 10 * age;
        const facet = shard(c, x, y, len, wid, rot, 3, ICE, true);
        c.globalAlpha = fade * (1 - age / life);
        c.strokeStyle = CREAM; c.lineWidth = 2.5;
        c.beginPath();
        const p0 = facet(-len * 0.55, 0), p1 = facet(len, 0), p2 = facet(0, -wid * 0.42);
        c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]);
        c.closePath(); c.stroke();
      }

      const cols = [CYAN, ICE, CREAM, '#b8efff', ICE_D];
      for (let i = 0; i < 20; i++) {
        const life = 0.38 + rnd(s, i, 8) * 0.2;
        if (age > life) continue;
        const a = rnd(s, i, 1) * Math.PI * 2;
        const sp = 280 + rnd(s, i, 2) * 300;
        const x = Math.cos(a) * sp * age - drift * 0.28 * age;
        const y = Math.sin(a) * sp * age + 0.5 * 380 * a2;
        const len = 12 + rnd(s, i, 3) * 24;
        shard(c, x, y, len, 5 + rnd(s, i, 4) * 10,
          rnd(s, i, 5) * Math.PI * 2 + (rnd(s, i, 6) - 0.5) * 12 * age,
          i % 3, cols[i % 5], len > 16);
      }
      // Sparkles + drifting snow.
      for (let i = 0; i < 10; i++) {
        const a = rnd(s, i, 11) * Math.PI * 2;
        const sp = 200 + rnd(s, i, 12) * 260;
        const tw = 0.65 + 0.35 * Math.sin(clock * 20 + i * 1.9);
        const sz = (6 + rnd(s, i, 13) * 8) * tw;
        star(c, Math.cos(a) * sp * age - drift * 0.28 * age,
          Math.sin(a) * sp * age + 0.5 * 260 * a2, sz, sz * 0.22, 4, a);
        c.globalAlpha = fade * tw; c.fillStyle = i % 2 ? ICE : CREAM; c.fill();
      }
      for (let i = 0; i < 12; i++) {
        const a = rnd(s, i, 14) * Math.PI * 2;
        const sp = 140 + rnd(s, i, 15) * 240;
        dot(c, Math.cos(a) * sp * age - drift * 0.28 * age,
          Math.sin(a) * sp * age + 0.5 * 180 * a2, 2 + rnd(s, i, 16) * 3.5,
          i % 2 ? CREAM : CYAN, fade * (1 - u));
      }
    }
  } finally {
    c.restore();
  }
}
