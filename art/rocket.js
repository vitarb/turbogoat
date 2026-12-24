// TurboGoat rocket engine — compact retro arcade art.
// Centered at (0,0), facing right, body within x -31..28, y -14..14.
// Flame trails left from the exhaust nozzle at x -31.
// Deterministic, no imports, no external assets.

const INK = '#201c48';
const CORAL = '#ff485c';
const GOLD = '#ffda42';

export function drawRocket(c, phase, lift, turbo) {
  const freq = turbo ? 22 : 16;
  const flick = 1 + 0.025 * Math.sin(phase * freq) + 0.012 * Math.sin(phase * freq * 1.7 + 1.3);
  const baseLen = turbo ? 175 : 25 + lift * 70;
  const len = baseLen * flick;
  const hw = turbo ? 7.6 : 5.2 + lift * 1.6;
  const pulse = 1 + 0.07 * Math.sin(phase * freq + 0.6);

  c.save();
  try {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = INK;

    // --- Layered tapered flame plume, trailing LEFT from the nozzle ---
    function flame(fLen, fHw, fill, alpha, seed) {
      const tipY = Math.sin(phase * freq * 1.3 + seed) * (1.2 + fLen * 0.012);
      const wob = Math.sin(phase * freq * 0.9 + seed * 2.1) * fHw * 0.22;
      c.globalAlpha = alpha;
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(-30, -fHw);
      c.quadraticCurveTo(-30 - fLen * 0.45, -fHw * 0.72 + wob, -30 - fLen, tipY);
      c.quadraticCurveTo(-30 - fLen * 0.45, fHw * 0.72 + wob, -30, fHw);
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
    }

    if (turbo) {
      flame(len * 1.02, hw + 2.1, '#22d3ee', 0.38, 0.4); // cyan halo
      flame(len, hw, '#22d3ee', 1, 0.1); // outer cyan
      flame(len * 0.72, hw * 0.68, '#67e8f9', 1, 1.1); // mid cyan
      flame(len * 0.48, hw * 0.42, '#ecfeff', 1, 2.0); // inner near-white
      flame(len * 0.27, hw * 0.24, '#ffffff', 1, 2.9); // white core
    } else {
      flame(len, hw, CORAL, 1, 0.1); // outer coral / red-orange
      flame(len * 0.74, hw * 0.68, '#ff7a3d', 1, 1.1); // mid orange
      flame(len * 0.5, hw * 0.42, GOLD, 1, 2.0); // inner gold
      flame(len * 0.28, hw * 0.24, '#fff7cc', 1, 2.9); // pale core
    }

    // --- Top / bottom fins (tips reach y +/-14 with 3px outline) ---
    function fin(sign) {
      c.fillStyle = CORAL;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-19, sign * 9.5);
      c.lineTo(-5, sign * 9.5);
      c.lineTo(-11, sign * 12.5);
      c.lineTo(-19, sign * 11.2);
      c.closePath();
      c.fill();
      c.stroke();
      // Gold fin tip + inner seam
      c.fillStyle = GOLD;
      c.beginPath();
      c.moveTo(-13.5, sign * 12.5);
      c.lineTo(-11, sign * 12.5);
      c.lineTo(-13.2, sign * 11.2);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(32,28,72,0.65)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-16.5, sign * 10.2);
      c.lineTo(-9, sign * 10.2);
      c.stroke();
      c.strokeStyle = INK;
    }
    fin(-1);
    fin(1);

    // --- Main hull: coral, facing right ---
    c.fillStyle = CORAL;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-22, -10);
    c.lineTo(10, -10);
    c.quadraticCurveTo(20, -9.5, 26.5, 0);
    c.quadraticCurveTo(20, 9.5, 10, 10);
    c.lineTo(-22, 10);
    c.quadraticCurveTo(-24.5, 0, -22, -10);
    c.closePath();
    c.fill();
    c.stroke();

    // Top orange panel + white highlight stripe
    c.fillStyle = '#ff8a4d';
    c.beginPath();
    c.moveTo(-21.5, -9.4);
    c.lineTo(9, -9.4);
    c.quadraticCurveTo(17, -8.6, 21.5, -4.5);
    c.quadraticCurveTo(15, -6.2, 9, -6.4);
    c.lineTo(-21.5, -6.4);
    c.closePath();
    c.fill();

    c.globalAlpha = 0.5;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(-18, -7.6);
    c.lineTo(5, -7.6);
    c.quadraticCurveTo(14, -7.2, 19, -3);
    c.quadraticCurveTo(13, -5.2, 5, -5.4);
    c.lineTo(-18, -5.4);
    c.closePath();
    c.fill();
    c.globalAlpha = 1;

    // Gold midline
    c.strokeStyle = GOLD;
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-22, -0.8);
    c.lineTo(10, -0.8);
    c.quadraticCurveTo(19, -0.8, 23.5, 0);
    c.stroke();
    c.strokeStyle = INK;

    // Panel seams
    c.strokeStyle = 'rgba(32,28,72,0.5)';
    c.lineWidth = 1.5;
    for (const sx of [-10, 2]) {
      c.beginPath();
      c.moveTo(sx, -9.5);
      c.quadraticCurveTo(sx + 1, 0, sx, 9.5);
      c.stroke();
    }
    c.strokeStyle = INK;

    // --- Gold nose cone ---
    c.fillStyle = GOLD;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(11, -9.2);
    c.quadraticCurveTo(19, -8.5, 26.5, 0);
    c.quadraticCurveTo(19, 8.5, 11, 9.2);
    c.closePath();
    c.fill();
    c.stroke();
    c.globalAlpha = 0.55;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(13.5, -6.5);
    c.quadraticCurveTo(19, -6, 22.5, -1.5);
    c.quadraticCurveTo(18, -3.6, 13.5, -4.2);
    c.closePath();
    c.fill();
    c.globalAlpha = 1;

    // --- Steel mounting clamps (goat-flank straps) with bolts ---
    function clamp(x) {
      c.fillStyle = '#cbd5e1';
      c.lineWidth = 2.5;
      c.beginPath();
      c.rect(x, -10.5, 3.5, 21);
      c.fill();
      c.stroke();
      c.fillStyle = '#94a3b8';
      c.beginPath();
      c.rect(x, -10.5, 1.2, 21);
      c.fill();
      for (const by of [-8.2, 8.2]) {
        c.fillStyle = GOLD;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(x + 1.75, by, 1.35, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    }
    clamp(-18.5);
    clamp(-3.5);

    // Hull rivets
    c.fillStyle = INK;
    for (const rx of [-13, -7, 7]) {
      c.beginPath();
      c.arc(rx, 7.4, 1.1, 0, Math.PI * 2);
      c.fill();
    }

    // --- Porthole: steel ring, sunset pink-peach glass ---
    c.fillStyle = '#e8eef5';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(4, -2.6, 6, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#ffd6e8';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(4, -2.6, 4.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#c4b5fd'; // lavender lower glass
    c.beginPath();
    c.arc(4, -1.1, 2.6, 0, Math.PI);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(2.3, -4, 1.3, 0, Math.PI * 2);
    c.fill();

    // --- Exhaust nozzle, flaring left to x -31 ---
    c.fillStyle = '#b8c4d6';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-29.5, -8.5);
    c.quadraticCurveTo(-26, -8.2, -23, -6);
    c.lineTo(-21.5, -5);
    c.lineTo(-21.5, 5);
    c.lineTo(-23, 6);
    c.quadraticCurveTo(-26, 8.2, -29.5, 8.5);
    c.closePath();
    c.fill();
    c.stroke();

    c.fillStyle = '#64748b'; // inner bell
    c.beginPath();
    c.moveTo(-28.5, -7);
    c.quadraticCurveTo(-25.5, -6.6, -22.5, -4.4);
    c.lineTo(-22.5, 4.4);
    c.quadraticCurveTo(-25.5, 6.6, -28.5, 7);
    c.closePath();
    c.fill();

    // Bell ribs + top highlight
    c.strokeStyle = 'rgba(32,28,72,0.6)';
    c.lineWidth = 1.5;
    for (const ry of [-5.4, 5.4]) {
      c.beginPath();
      c.moveTo(-28.6, ry * 0.82);
      c.quadraticCurveTo(-25.5, ry, -23, ry * 0.92);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,0.75)';
    c.beginPath();
    c.moveTo(-28.8, -8);
    c.quadraticCurveTo(-26, -7.6, -24, -6);
    c.stroke();
    c.strokeStyle = INK;

    // Glowing nozzle core, brightening with lift / turbo
    c.fillStyle = turbo ? '#ffffff' : lift ? '#fff3b0' : GOLD;
    c.beginPath();
    c.ellipse(-29.2, 0, 1.9 * pulse, 4.6 * pulse, 0, 0, Math.PI * 2);
    c.fill();
    // Dark mouth rim over the core edge
    c.fillStyle = INK;
    c.beginPath();
    c.ellipse(-29.5, 0, 1.1, 7.4, 0, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 2;
    c.stroke();

    // Throat ring + bolts
    c.fillStyle = '#94a3b8';
    c.lineWidth = 2.5;
    c.beginPath();
    c.rect(-22.5, -6.2, 2.2, 12.4);
    c.fill();
    c.stroke();
    c.fillStyle = GOLD;
    for (const by of [-4.4, 4.4]) {
      c.beginPath();
      c.arc(-21.4, by, 0.95, 0, Math.PI * 2);
      c.fill();
    }
  } finally {
    c.restore();
  }
}
