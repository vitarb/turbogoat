// TurboGoat hazard: spiky dark-violet ice-crystal cluster.
// Caller sets the transform so the origin is the cluster centre on its
// baseline (x0, y0). The cluster grows UP: y 0 -> -h, fixed width 78
// (x -39..39). Flipping / world scrolling is the caller's job.
export function drawIce(c, h, t) {
  // Subtle pulse only: rim glow / glint alpha + a <=1.2px sway of
  // secondary glints. The silhouette itself stays inside the bounds.
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
  const sway = Math.sin(t * 1.7) * 1.2;

  const INK = '#201c48';
  const CORAL = '#ff485c';
  const GOLD = '#ffda42';
  const WHITE = '#ffffff';

  const Y = (f) => -f * h;
  const P = (x, f) => [x, Y(f)];
  const line = (pts) => {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  };
  const poly = (pts, fill, stroke, lw) => {
    line(pts);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  };
  const open = (pts, stroke, lw) => {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = stroke; c.lineWidth = lw; c.stroke();
  };
  // One crystal: tip + jagged left/right edges down to bases.
  // Facets split on the ridge (tip -> base midpoint).
  const crystal = (tipX, tipF, left, right, baseL, baseR,
                   fill, leftFill, rightFill, crimson) => {
    const tip = P(tipX, tipF);
    const lp = left.map((p) => P(p[0], p[1]));
    const rp = right.map((p) => P(p[0], p[1]));
    const bl = [baseL, 0], br = [baseR, 0];
    const ridge = [(baseL + baseR) / 2, 0];
    const whole = [tip, ...rp, br, bl, ...lp.slice().reverse()];
    poly(whole, fill, null, 0);
    poly([tip, ...lp, bl, ridge], leftFill, null, 0);
    poly([tip, ridge, br, ...rp.slice().reverse()], rightFill, null, 0);
    if (crimson) {
      // Crimson facet hugging the right of the ridge, below the tip.
      poly([tip, P(tipX + 7, tipF * 0.62), P(tipX + 1, tipF * 0.58)], crimson, null, 0);
    }
    poly(whole, null, INK, 3.5);
    open([tip, ...rp], CORAL, 1.8); // hot coral right edge
    open([tip, ...lp], CORAL, 2.4); // stronger coral left edge
    open([tip, ridge], INK, 1.6);   // ridge
  };
  const glint = (gx, f, r, alpha) => {
    const gy = Y(f), s = r * 0.38;
    c.globalAlpha = alpha;
    poly([[gx, gy - r], [gx + s, gy - s], [gx + r, gy], [gx + s, gy + s],
          [gx, gy + r], [gx - s, gy + s], [gx - r, gy], [gx - s, gy - s]],
         WHITE, INK, 1.2);
    c.globalAlpha = 1;
  };
  const diamond = (gx, f, r, fill) => {
    poly([[gx, Y(f) - r], [gx + r * 0.7, Y(f)], [gx, Y(f) + r],
          [gx - r * 0.7, Y(f)]], fill, INK, 1.4);
  };

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Back crystal — widest, darkest, sets the jagged skyline.
  crystal(-4, 0.96,
    [[-16, 0.66], [-24, 0.38], [-31, 0.42], [-39, 0.20]],
    [[8, 0.72], [16, 0.78], [26, 0.50], [34, 0.55], [39, 0.22]],
    -39, 39, '#241a4d', '#3b2a7a', '#1d1540', '#8f0f2d');

  // Left crystal.
  crystal(-21, 0.76,
    [[-27, 0.56], [-33, 0.34], [-35, 0.18]],
    [[-12, 0.55], [-6, 0.60], [-1, 0.38]],
    -35, 2, '#33235f', '#54409c', '#2c1e55', '#c81e3a');

  // Right crystal — tallest of the sides.
  crystal(18, 0.88,
    [[12, 0.58], [6, 0.62], [2, 0.40]],
    [[26, 0.64], [33, 0.68], [38, 0.44], [39, 0.20]],
    1, 39, '#3a2870', '#6b4fc0', '#2e2060', '#d61f3f');

  // Central main spike — reaches -h, the menacing point.
  crystal(-2, 1.0,
    [[-10, 0.78], [-12, 0.52], [-14, 0.56], [-13, 0.30], [-15, 0.14]],
    [[4, 0.78], [9, 0.84], [11, 0.58], [13, 0.62], [12, 0.32], [14, 0.18]],
    -15, 14, '#3f2d80', '#7a5ce0', '#2c1e58', '#e02646');

  // Jagged ice base, anchored on y = 0.
  const baseTop = [[-39, -6], [-30, -3], [-22, -8], [-14, -3], [-6, -9],
                   [2, -3], [10, -8], [18, -3], [26, -7], [34, -3], [39, -6]];
  poly([[-39, 0], ...baseTop, [39, 0]], '#1f1842', INK, 3);
  open(baseTop, CORAL, 1.8);

  // White glints (pulse only changes alpha) + gold accents.
  glint(-9 + sway, 0.84, 5, 0.75 + 0.25 * pulse);
  glint(7 - sway, 0.68, 4, 0.7 + 0.3 * (1 - pulse));
  glint(24, 0.58, 4, 0.75 + 0.25 * pulse);
  glint(-27, 0.48, 3.5, 0.7 + 0.3 * (1 - pulse));
  diamond(-21, 0.52, 4, GOLD);
  diamond(18, 0.74, 3.5, GOLD);

  // Pulsing coral rim, kept subtle so the indigo outline still reads.
  c.globalAlpha = 0.22 + 0.18 * pulse;
  open([P(-2, 1.0), P(4, 0.78), P(9, 0.84), P(11, 0.58), P(13, 0.62)], CORAL, 5);
  open([P(-2, 1.0), P(-10, 0.78), P(-12, 0.52), P(-14, 0.56)], CORAL, 5);
  c.globalAlpha = 1;

  c.restore();
}
