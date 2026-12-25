// TurboGoat — snow trail / ice-cliff layer.
// drawSnow(c, d): 1280x720 logical space, y down.
// d = total travelled distance in px (world scrolls LEFT, ~440 px/s).
// All ground geometry is periodic with PERIOD=280 px, so shifting d by
// any multiple of 280 reproduces the frame exactly (seamless tiling).
// Deterministic, hand-crafted, self-contained, no side effects.

const W = 1280;
const H = 720;
const TOP = 590; // flat snowy top edge, exactly
const PERIOD = 280;

const INDIGO = '#201c48';
const CORAL = '#ff485c';
const GOLD = '#ffda42';

function poly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}

function line(c, x1, y1, x2, y2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

export function drawSnow(c, d) {
  c.save();

  // ---- Cliff: one 280px tile, drawn 6 times covering the screen -----
  // Bottom profiles are shared between layers so bands butt exactly.
  const snowBot = [606, 610, 604, 609, 607, 605, 610, 606]; // x = 0,40,...,280
  const iceBot  = [628, 633, 626, 632, 629, 627, 634, 628];
  const rock1   = [662, 668, 660, 666, 663, 661, 668, 662];
  const rock2   = [694, 700, 692, 697, 695, 693, 699, 694];

  const off = ((d % PERIOD) + PERIOD) % PERIOD;
  const firstX = -off - PERIOD; // tile origins on screen

  // Rock base first: guarantees full coverage down to y=720.
  c.fillStyle = INDIGO;
  c.fillRect(0, 628, W, H - 628);

  const tiles = 7;
  const seamPts = (profile) => {
    const pts = [];
    for (let k = 0; k < tiles; k++) {
      const ox = firstX + k * PERIOD;
      for (let i = 0; i < 7; i++) pts.push([ox + i * 40, profile[i]]);
    }
    pts.push([firstX + tiles * PERIOD, profile[0]]);
    return pts;
  };
  const strokeSeam = (pts, style, lw) => {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = style;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.stroke();
  };

  const snowPts = seamPts(snowBot);
  const icePts = seamPts(iceBot);
  const r1Pts = seamPts(rock1);
  const r2Pts = seamPts(rock2);
  const xStart = firstX;
  const xEnd = firstX + tiles * PERIOD;

  // Seamless rock strata fills (no vertical tile borders).
  const fillBand = (topPts, botPts, fill) => {
    poly(c, topPts.concat(botPts.slice().reverse()));
    c.fillStyle = fill;
    c.fill();
  };
  fillBand(icePts, r1Pts, '#2d2768');
  fillBand(r1Pts, r2Pts, '#26205c');
  poly(c, r2Pts.concat([[xEnd, H], [xStart, H]]));
  c.fillStyle = '#1b1739';
  c.fill();
  strokeSeam(r1Pts, '#16123a', 3);
  strokeSeam(r2Pts, '#16123a', 3);

  // Seamless turquoise ice rim.
  const iceGrad = c.createLinearGradient(0, 604, 0, 634);
  iceGrad.addColorStop(0, '#5ff2d8');
  iceGrad.addColorStop(0.5, '#22d3b8');
  iceGrad.addColorStop(1, '#0f9aa8');
  fillBand(snowPts, icePts, iceGrad);

  // Seamless white snow rim, flat top at y=590.
  poly(c, [[xStart, TOP], [xEnd, TOP]].concat(snowPts.slice().reverse()));
  c.fillStyle = '#ffffff';
  c.fill();

  // Tile-periodic highlights, accents, and snow streaks.
  for (let k = 0; k < tiles; k++) {
    const ox = firstX + k * PERIOD;
    c.fillStyle = '#a8fff0';
    poly(c, [[ox + 18, 614], [ox + 62, 611], [ox + 48, 621], [ox + 12, 620]]);
    c.fill();
    poly(c, [[ox + 196, 613], [ox + 232, 611], [ox + 220, 622], [ox + 190, 621]]);
    c.fill();
    c.fillStyle = GOLD;
    poly(c, [[ox + 128, 611], [ox + 136, 616], [ox + 128, 621], [ox + 120, 616]]);
    c.fill();
    c.fillStyle = CORAL;
    poly(c, [[ox + 256, 612], [ox + 264, 617], [ox + 256, 622], [ox + 248, 617]]);
    c.fill();

    // Snow sparkle streaks (speed lines, move with d).
    c.strokeStyle = '#cdd8ff';
    c.lineWidth = 3;
    line(c, ox + 18, 596, ox + 46, 596);
    line(c, ox + 110, 600, ox + 132, 600);
    line(c, ox + 198, 595, ox + 232, 595);
    line(c, ox + 250, 601, ox + 272, 601);
  }

  // Continuous horizontal outlines along snow and ice lips.
  strokeSeam(icePts, INDIGO, 4);
  strokeSeam(snowPts, INDIGO, 4);

  // Sharp indigo top edge across the full width.
  c.strokeStyle = INDIGO;
  c.lineWidth = 6;
  line(c, 0, TOP, W, TOP);

  // ---- Facets + icicles, clipped to the rock (y >= 632) --------------
  c.save();
  c.beginPath();
  c.rect(0, 632, W, H - 632);
  c.clip();

  for (let k = 0; k < tiles; k++) {
    const ox = firstX + k * PERIOD;
    const facets = [
      { pts: [[10, 642], [112, 638], [96, 684], [18, 682]], fill: '#3b3380' },
      { pts: [[92, 672], [204, 668], [186, 712], [104, 710]], fill: '#1e1a45' },
      { pts: [[188, 642], [272, 638], [262, 676], [196, 674]], fill: '#453d8c' },
      { pts: [[128, 686], [262, 684], [244, 720], [140, 720]], fill: '#2a2460' },
      { pts: [[228, 692], [276, 690], [268, 708], [236, 710]], fill: GOLD },
      { pts: [[38, 696], [82, 694], [74, 716], [44, 716]], fill: CORAL },
    ];
    for (const f of facets) {
      poly(c, f.pts.map(([x, y]) => [ox + x, y]));
      c.fillStyle = f.fill;
      c.fill();
      c.strokeStyle = INDIGO;
      c.lineWidth = 3;
      c.stroke();
    }

    // Icicles hanging from the turquoise rim.
    const icicles = [
      { x: 30, w: 14, len: 28 },
      { x: 140, w: 12, len: 36 },
      { x: 255, w: 14, len: 22 },
    ];
    for (const ic of icicles) {
      poly(c, [
        [ox + ic.x - ic.w / 2, 630],
        [ox + ic.x + ic.w / 2, 630],
        [ox + ic.x + 2, 630 + ic.len],
        [ox + ic.x - 2, 630 + ic.len],
      ]);
      c.fillStyle = '#eaffff';
      c.fill();
      c.strokeStyle = INDIGO;
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = '#22d3b8';
      c.lineWidth = 2;
      line(c, ox + ic.x, 634, ox + ic.x, 630 + ic.len - 4);
    }
  }
  c.restore();

  c.restore();
}
