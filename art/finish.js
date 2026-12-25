export function drawFinish(c, t) {
  const INDIGO = '#201c48';
  const CORAL = '#ff485c';
  const GOLD = '#ffda42';
  const CREAM = '#fff6e6';
  const INK = '#191735';
  const WHITE = '#ffffff';

  const cx = 0;
  const TOP = 108;      // pole tops
  const SNOW = 590;     // snow line / pole feet
  const HALF = 110;     // banner half-width (~220 wide, centred on gate)
  const x0 = cx - HALF;
  const x1 = cx + HALF;

  c.save();
  try {
    c.lineJoin = 'round';
    c.lineCap = 'round';

    // ---- poles (thin, so the y200-540 flight path stays mostly clear) ----
    const pole = (px, flagDir) => {
      c.fillStyle = INDIGO;
      c.fillRect(px - 3.5, TOP, 7, SNOW - TOP);
      // gold race bands
      c.fillStyle = GOLD;
      for (let y = 232; y < SNOW - 12; y += 88) c.fillRect(px - 3.5, y, 7, 15);
      // cream foot + gold cap
      c.fillStyle = CREAM;
      c.fillRect(px - 6, SNOW - 12, 12, 12);
      c.fillStyle = GOLD;
      c.beginPath(); c.arc(px, TOP + 2, 6.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = INDIGO; c.lineWidth = 2; c.stroke();
      // waving pennant flying outward from the cap
      const len = 46, h = 26, steps = 6;
      c.beginPath();
      c.moveTo(px, TOP + 4);
      for (let i = 1; i <= steps; i++) {
        const f = i / steps;
        c.lineTo(px + flagDir * len * f,
          TOP + 4 + Math.sin(t * 7.3 + f * 2.4) * 4.5 * f);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps;
        c.lineTo(px + flagDir * len * f,
          TOP + 4 + h + Math.sin(t * 7.3 + f * 2.4 + 1.3) * 4.5 * f);
      }
      c.closePath();
      c.fillStyle = flagDir < 0 ? CORAL : GOLD;
      c.fill();
      c.strokeStyle = INDIGO; c.lineWidth = 2.5; c.stroke();
      // spot on the flag
      c.fillStyle = flagDir < 0 ? CREAM : INDIGO;
      c.beginPath();
      c.arc(px + flagDir * 13, TOP + 17 + Math.sin(t * 7.3 + 0.8) * 2, 4, 0, Math.PI * 2);
      c.fill();
    };
    pole(x0, -1);
    pole(x1, 1);

    // ---- checkered rows -------------------------------------------------
    const checkerRow = (x, y, w, h, sq) => {
      const cols = Math.max(1, Math.round(w / sq));
      const cw = w / cols;
      for (let i = 0; i < cols; i++) {
        c.fillStyle = i % 2 === 0 ? INK : WHITE;
        c.fillRect(x + i * cw, y, cw + 0.5, h);
      }
      c.strokeStyle = INDIGO; c.lineWidth = 2;
      c.strokeRect(x, y, w, h);
    };

    // ---- banner (top only: y108-192) ------------------------------------
    const by = TOP, bh = 84;
    // soft drop shadow
    c.fillStyle = 'rgba(32,28,72,0.20)';
    c.fillRect(x0 + 5, by + 6, HALF * 2, bh);
    // coral body, indigo outline
    c.fillStyle = CORAL;
    c.fillRect(x0, by, HALF * 2, bh);
    c.strokeStyle = INDIGO; c.lineWidth = 3.5;
    c.strokeRect(x0, by, HALF * 2, bh);
    // cream inner panel
    c.fillStyle = CREAM;
    c.fillRect(x0 + 10, by + 20, HALF * 2 - 20, bh - 34);
    c.strokeStyle = INDIGO; c.lineWidth = 2;
    c.strokeRect(x0 + 10, by + 20, HALF * 2 - 20, bh - 34);
    // checkered friezes top & bottom of the banner
    checkerRow(x0, by + 3, HALF * 2, 12, 20);
    checkerRow(x0, by + bh - 15, HALF * 2, 12, 20);
    // sign
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = "700 11px Label, 'Arial Black', Arial, Helvetica, sans-serif";
    c.fillStyle = INDIGO;
    c.fillText('TURBOGOAT', cx, by + 31);
    c.font = "900 38px Display, 'Arial Black', Arial, Helvetica, sans-serif";
    c.lineWidth = 6; c.strokeStyle = INDIGO;
    c.strokeText('FINISH', cx, by + 58);
    c.fillStyle = CORAL;
    c.fillText('FINISH', cx, by + 58);

    // ---- small pennant bunting under the banner (edges only, shallow) ---
    const cols = 10;
    for (let i = 0; i < cols; i++) {
      const f = (i + 0.5) / cols;
      const px = x0 + f * HALF * 2;
      const py = by + bh + Math.sin(f * Math.PI) * 7
        + Math.sin(t * 5 + i * 1.1) * 1.5;
      c.beginPath();
      c.moveTo(px - 9, py);
      c.lineTo(px + 9, py);
      c.lineTo(px, py + 15);
      c.closePath();
      c.fillStyle = i % 3 === 0 ? GOLD : i % 3 === 1 ? CORAL : CREAM;
      c.fill();
      c.strokeStyle = INDIGO; c.lineWidth = 1.8; c.stroke();
    }

    // ---- checkered finish strip at the snow (below flight path) ---------
    c.fillStyle = 'rgba(32,28,72,0.20)';
    c.fillRect(x0 + 4, SNOW - 44 + 5, HALF * 2, 44);
    checkerRow(x0, SNOW - 44, HALF * 2, 44, 22);
    c.fillStyle = CORAL;
    c.fillRect(x0, SNOW - 48, HALF * 2, 4);
    c.fillStyle = GOLD;
    c.fillRect(x0, SNOW - 4, HALF * 2, 4);
  } finally {
    c.restore();
  }
}
