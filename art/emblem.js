// TurboGoat emblem — front-facing goat mascot badge.
// Drawn in a 100x100 box centred on the origin (transparent outside a
// radius-49 circle). No text, no assets, fully deterministic.
// drawEmblem(c, d, t): d = total distance in px (world drifts LEFT),
// t = seconds. Both optional; defaults keep a static, favicon-readable badge.

export function drawEmblem(c, d, t) {
  if (!c) return;
  const dist = Number.isFinite(d) ? d : 0;
  const time = Number.isFinite(t) ? t : 0;
  const wrap = (v, n) => ((v % n) + n) % n;

  const INK = '#201c48'; // indigo outlines
  const CORAL = '#ff485c';
  const GOLD = '#ffda42';

  function poly(pts, fill, stroke, lw) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3.2; c.stroke(); }
  }

  function circ(x, y, r, fill, stroke, lw) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  }

  function strokePath(fn, stroke, lw) {
    c.beginPath();
    fn();
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // --- Badge: sunset sky, clipped to the circle ---------------------------
  c.beginPath();
  c.arc(0, 0, 48, 0, Math.PI * 2);
  c.clip();

  const sky = c.createLinearGradient(0, -48, 0, 48);
  sky.addColorStop(0, '#b7a6e8'); // lavender
  sky.addColorStop(0.38, '#ffc9a3'); // peach
  sky.addColorStop(0.68, '#ff9aa6'); // pink
  sky.addColorStop(1, '#ff6b7d'); // coral pink
  c.fillStyle = sky;
  c.fillRect(-48, -48, 96, 96);

  // Sun, peeking above the forehead between the horns.
  circ(0, -20, 21, GOLD, INK, 3);

  // Clouds drifting LEFT with the world. Centres are generated only
  // inside +/-38 so no geometry ever leaves the badge bounds.
  function cloud(x, y, s) {
    c.globalAlpha = 0.85;
    c.fillStyle = '#ffd9d6';
    c.beginPath();
    c.ellipse(x, y, 11 * s, 4.6 * s, 0, 0, Math.PI * 2);
    c.ellipse(x - 7 * s, y + 1.4 * s, 7 * s, 3.6 * s, 0, 0, Math.PI * 2);
    c.ellipse(x + 7 * s, y + 1.4 * s, 7 * s, 3.6 * s, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
  const cloudPhase = wrap(dist * 0.18, 48);
  for (let k = -1; k <= 2; k++) {
    const cx = k * 48 - cloudPhase;
    if (cx >= -38 && cx <= 38) cloud(cx, k % 2 === 0 ? -36 : -30, k % 2 === 0 ? 1 : 0.8);
  }

  // Angular indigo hills along the bottom, slower leftward parallax.
  // Peaks are generated only inside +/-48, so the ridge scrolls seamlessly.
  const hillPhase = wrap(dist * 0.35, 32);
  const ridge = [[-48, 48], [-48, 36]];
  for (let k = -1; k <= 2; k++) {
    const px = k * 32 - hillPhase;
    if (px >= -48 && px <= 48) ridge.push([px, k % 2 === 0 ? 26 : 34]);
  }
  ridge.push([48, 36], [48, 48]);
  poly(ridge, '#2b2458', null);

  // Gold ring behind the goat.
  circ(0, 0, 43, null, GOLD, 2.5);

  // --- Goat head (gentle bob with t) ---------------------------------------
  const bob = Math.sin(time * 2.2) * 1.0;
  c.save();
  c.translate(0, bob);

  // Golden curving horns: indigo under-stroke, then gold, then highlight.
  function horn(s) {
    const trace = () => {
      c.moveTo(s * 12, -27);
      c.bezierCurveTo(s * 20, -41, s * 32, -46, s * 38, -39);
      c.bezierCurveTo(s * 42, -34, s * 39, -27, s * 32, -27);
    };
    strokePath(trace, INK, 13);
    strokePath(trace, GOLD, 8.5);
    strokePath(() => {
      c.moveTo(s * 16, -31);
      c.bezierCurveTo(s * 24, -42, s * 33, -45, s * 38, -39);
    }, '#fff3a0', 2.6);
    // One horn-ring band.
    strokePath(() => {
      c.moveTo(s * 28, -43);
      c.lineTo(s * 32, -38);
    }, INK, 2.2);
  }
  horn(-1);
  horn(1);

  // Angular ears with pink inner ear.
  function ear(s) {
    poly([[s * 23, -19], [s * 44, -25], [s * 46, -12], [s * 27, -4]], '#ffffff', INK, 3.2);
    poly([[s * 28, -15], [s * 40, -19], [s * 39, -11], [s * 29, -7]], '#ff9aa6', null);
  }
  ear(-1);
  ear(1);

  // Head: angular white face.
  poly([
    [-17, -32], [-24, -20], [-28, -4], [-24, 12], [-14, 22],
    [14, 22], [24, 12], [28, -4], [24, -20], [17, -32], [0, -36],
  ], '#ffffff', INK, 3.5);

  // Forehead tuft.
  poly([[-11, -32], [-6, -43], [-2, -34], [2, -44], [6, -34], [11, -32]], '#ffffff', INK, 2.8);

  // Pointed beard.
  poly([[-14, 19], [14, 19], [9, 30], [5, 39], [0, 46], [-5, 39], [-9, 30]], '#ffffff', INK, 3.2);
  strokePath(() => { c.moveTo(0, 21); c.lineTo(0, 43); }, INK, 2);

  // Muzzle, indigo nose, mouth.
  poly([[-13, 7], [13, 7], [12, 20], [-12, 20]], '#ffe7c8', null);
  poly([[-8, 10], [8, 10], [6, 17], [-6, 17]], INK, null);
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(-3, 13.5, 1.3, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(3, 13.5, 1.3, 0, Math.PI * 2); c.fill();
  strokePath(() => { c.moveTo(-6, 19); c.lineTo(0, 22); c.lineTo(6, 19); }, INK, 2.4);

  // Coral racing glasses: dark lenses, coral frame, temples, highlights.
  function lens(s) {
    poly([[s * 28, -9], [s * 9, -11], [s * 9, 5], [s * 27, 3]], INK, CORAL, 4.2);
    c.globalAlpha = 0.9;
    poly([[s * 22, -8], [s * 16, -8], [s * 20, 2], [s * 25, 2]], '#ffffff', null);
    c.globalAlpha = 1;
    strokePath(() => { c.moveTo(s * 28, -9); c.lineTo(s * 41, -14); }, CORAL, 4);
  }
  lens(-1);
  lens(1);
  strokePath(() => { c.moveTo(-9, -9); c.quadraticCurveTo(0, -13, 9, -9); }, CORAL, 4);

  c.restore(); // bob

  // --- Badge rim on top ------------------------------------------------------
  circ(0, 0, 48, null, INK, 3.5);
  c.restore();
}
