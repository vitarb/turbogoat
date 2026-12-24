// TurboGoat gondola lift — mid-distance parallax layer.
// drawGondola(c, d, t): 1280x720, y down. d = total distance in px
// (world moves left at 0.22 * d); t = seconds. Deterministic, no assets.
export function drawGondola(c, d, t) {
  const W = 1280, INK = '#201c48', CORAL = '#ff485c', GOLD = '#ffda42';
  const off = (factor, period) => {
    let o = (d * factor) % period;
    return o < 0 ? o + period : o;
  };
  const poly = (pts, fill, stroke, lw) => {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  };
  const line = (x1, y1, x2, y2, style, lw) => {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = style; c.lineWidth = lw || 2; c.stroke();
  };
  const circle = (x, y, r, fill, stroke, lw) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  };

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // --- Cable lift: 0.22d, towers every 1080 px ---
  const TOP = 262, SAG = 368, PERIOD = 1080, HANGER = 24;
  const cableY = u => TOP + 2 * u * (1 - u) * (SAG - TOP);
  const xs = [];
  {
    const o = off(0.22, PERIOD);
    for (let k = -1; k * PERIOD - o < W + 85; k++) xs.push(k * PERIOD - o);
  }
  // Wires first: sagging up-cable, flatter return cable, diagonal stays.
  c.lineCap = 'round';
  xs.forEach(x => {
    c.beginPath(); c.moveTo(x, TOP);
    c.quadraticCurveTo(x + PERIOD / 2, SAG, x + PERIOD, TOP);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.globalAlpha = 0.7;
    c.beginPath(); c.moveTo(x, TOP + 16);
    c.quadraticCurveTo(x + PERIOD / 2, SAG + 16, x + PERIOD, TOP + 16);
    c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
    c.globalAlpha = 1;
    line(x, TOP + 6, x - 80, 560, INK, 1.5);
    line(x, TOP + 6, x + 80, 560, INK, 1.5);
  });
  // Towers: lattice legs to y=560, gold wheel at the cable line.
  xs.forEach(x => {
    const hw = y => 6 + 16 * (y - TOP) / (560 - TOP);
    line(x - 22, 560, x - 6, TOP + 8, INK, 5);
    line(x + 22, 560, x + 6, TOP + 8, INK, 5);
    [360, 450, 522].forEach(y => line(x - hw(y), y, x + hw(y), y, INK, 2.5));
    line(x - hw(410), 410, x + hw(480), 480, INK, 2);
    line(x + hw(410), 410, x - hw(480), 480, INK, 2);
    line(x - hw(330), 330, x + hw(392), 392, INK, 2);
    line(x + hw(330), 330, x - hw(392), 392, INK, 2);
    line(x - 31, 560, x - 13, 560, INK, 4);
    line(x + 13, 560, x + 31, 560, INK, 4);
    poly([[x - 20, TOP + 4], [x + 20, TOP + 4], [x + 16, TOP - 22], [x - 16, TOP - 22]],
         '#35306b', INK, 3);
    circle(x, TOP, 9, GOLD, INK, 2.5);
    circle(x, TOP, 3, INK, null, 0);
    circle(x, TOP - 27, 3, GOLD, INK, 1.5);
  });
  // Cabins: two per span, tops 286..341, bottoms <= 385, no passengers.
  xs.forEach((x) => {
    [230, 810].forEach((dx, ci) => {
      const u = dx / PERIOD;
      const cx = x + dx, cy = cableY(u) + HANGER;
      line(cx, cableY(u), cx, cy, INK, 2.5);
      c.save();
      c.translate(cx, cy);
      c.rotate(Math.sin(t * 1.15 + (ci) * 1.7) * 0.014);
      poly([[-29, 0], [29, 0], [26, 9], [-26, 9]], GOLD, INK, 2.5);
      poly([[-27, 9], [27, 9], [27, 44], [-27, 44]], CORAL, INK, 3);
      c.fillStyle = '#c92f42';
      c.fillRect(-5, 16, 10, 28);
      c.strokeStyle = INK; c.lineWidth = 2;
      c.strokeRect(-5, 16, 10, 28);
      [[-20, 16], [6, 16]].forEach(([wx, wy]) => {
        poly([[wx, wy], [wx + 14, wy], [wx + 14, wy + 14], [wx, wy + 14]], '#ffe9b8', INK, 2);
        line(wx + 3, wy + 11, wx + 11, wy + 3, GOLD, 2);
      });
      circle(2, 33, 1.8, GOLD, null, 0);
      c.fillStyle = INK; c.fillRect(-27, 38, 54, 6);
      c.restore();
    });
  });

  c.restore();
}
