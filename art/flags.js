// TurboGoat — slalom race flags.
// drawFlags(c, d, t): CanvasRenderingContext2D, 1280x720 logical (y down).
// d = total distance in px (world moves LEFT as d grows), t = seconds.
// Deterministic, no imports, no side effects beyond drawing.

const INK = '#201c48'; // indigo outline
const CORAL = '#ff485c';
const ORANGE = '#ff7a45'; // coral-orange shading
const GOLD = '#ffda42';
const CREAM = '#fff3d6';
const WHITE = '#ffffff';

const PERIOD = 950; // px between identical clusters
const GROUND_Y = 590;
const POLE_W = 7;
const FLAG_H = 72;
const FLAG_W = 128;
// Local pole offsets within a cluster (a tight pair, then a long gap).
const PAIR = [260, 350];
const POLE_TOP = 442;

function drawPennant(c, x, y, phase, t) {
  // Flutter: two slow waves, phase-shifted per flag. t only, so the
  // pattern stays exactly periodic in d.
  const w1 = Math.sin(t * 6.4 + phase) * 6;
  const w2 = Math.sin(t * 4.9 + phase * 1.7 + 1.3) * 4;
  const tipY = y + 34 + w2;

  // Coral-orange pennant body, streaming right from the pole.
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + 62, y - 3 + w1, x + FLAG_W, tipY);
  c.quadraticCurveTo(x + 62, y + FLAG_H + 3 + w1, x, y + FLAG_H);
  c.closePath();
  c.fillStyle = CORAL;
  c.fill();
  // Warm fold along the lower belly, keeps the flat vector look lively.
  c.beginPath();
  c.moveTo(x, y + FLAG_H);
  c.quadraticCurveTo(x + 62, y + FLAG_H + 3 + w1, x + FLAG_W, tipY);
  c.quadraticCurveTo(x + 78, tipY + 13 + w2 * 0.5, x + 40, y + FLAG_H - 11 + w1 * 0.5);
  c.closePath();
  c.fillStyle = ORANGE;
  c.fill();

  // Indigo outline on top of both fills.
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + 62, y - 3 + w1, x + FLAG_W, tipY);
  c.quadraticCurveTo(x + 62, y + FLAG_H + 3 + w1, x, y + FLAG_H);
  c.closePath();
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.stroke();

  // Two white right-pointing chevrons, riding the same flutter.
  const lift = w1 * 0.55;
  c.strokeStyle = WHITE;
  c.lineWidth = 9;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const cx = x + 26 + i * 34;
    c.beginPath();
    c.moveTo(cx, y + 15 + lift);
    c.lineTo(cx + 17, y + 36 + lift);
    c.lineTo(cx, y + 57 + lift);
    c.stroke();
  }
}

function drawPole(c, x, topY, phase, t) {
  // Planting cap at y=590.
  c.beginPath();
  c.moveTo(x - 13, GROUND_Y);
  c.lineTo(x + POLE_W + 13, GROUND_Y);
  c.lineTo(x + POLE_W + 4, GROUND_Y - 11);
  c.lineTo(x - 4, GROUND_Y - 11);
  c.closePath();
  c.fillStyle = INK;
  c.fill();

  // Thin gold / cream striped pole.
  let stripe = 0;
  for (let y = topY; y < GROUND_Y; y += 20, stripe++) {
    c.fillStyle = stripe % 2 === 0 ? GOLD : CREAM;
    c.fillRect(x, y, POLE_W, Math.min(20, GROUND_Y - y));
  }
  c.beginPath();
  c.rect(x, topY, POLE_W, GROUND_Y - topY);
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.stroke();

  // Gold finial ball.
  c.beginPath();
  c.arc(x + POLE_W / 2, topY - 7, 8, 0, Math.PI * 2);
  c.fillStyle = GOLD;
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.stroke();

  drawPennant(c, x + POLE_W, topY, phase, t);
}

export function drawFlags(c, d, t) {
  if (!c) return;
  const dist = Number.isFinite(d) ? d : 0;
  const time = Number.isFinite(t) ? t : 0;

  c.save();
  try {
    c.lineJoin = 'round';
    c.lineCap = 'round';

    // Draw every cluster intersecting the 1280px screen (plus flag margin),
    // so scrolling by exactly PERIOD reproduces the frame.
    const first = Math.floor((dist - 180) / PERIOD);
    const last = Math.floor((dist + 1280 + 180) / PERIOD);
    for (let k = first; k <= last; k++) {
      for (let i = 0; i < PAIR.length; i++) {
        const x = k * PERIOD + PAIR[i] - dist;
        if (x < -FLAG_W - 20 || x > 1280 + 20) continue;
        c.save();
        c.translate(x, GROUND_Y * .47);
        c.scale(.53, .53);
        drawPole(c, 0, POLE_TOP, i * 1.9, time);
        c.restore();
      }
    }
  } finally {
    c.restore();
  }
}
