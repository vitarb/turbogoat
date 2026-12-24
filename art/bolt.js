export function drawBolt(c, time) {
  const pulse = Math.sin(time * 2.3);
  const glint = Math.sin(time * 3.1);
  const glint2 = Math.sin(time * 3.1 + 1.7);

  c.save();
  try {
    c.lineJoin = 'round';
    c.lineCap = 'round';

    // Four-point white sparkle helper (drawn at x, y with radius r).
    const sparkle = (x, y, r, alpha) => {
      c.beginPath();
      c.moveTo(x, y - r);
      c.lineTo(x + r * 0.28, y - r * 0.28);
      c.lineTo(x + r, y);
      c.lineTo(x + r * 0.28, y + r * 0.28);
      c.lineTo(x, y + r);
      c.lineTo(x - r * 0.28, y + r * 0.28);
      c.lineTo(x - r, y);
      c.lineTo(x - r * 0.28, y - r * 0.28);
      c.closePath();
      c.fillStyle = `rgba(255,255,255,${alpha})`;
      c.fill();
      c.strokeStyle = '#201c48';
      c.lineWidth = 1.2;
      c.stroke();
    };

    // Halo: soft gold glow with a faint lavender ring (sunset sky).
    c.beginPath();
    c.arc(0, 0, 27 + pulse * 1.1, 0, Math.PI * 2);
    c.fillStyle = `rgba(255,218,66,${0.16 + 0.05 * pulse})`;
    c.fill();

    c.beginPath();
    c.arc(0, 0, 24.5 + pulse * 0.6, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(214,192,255,0.45)';
    c.lineWidth = 2;
    c.stroke();

    // Token: orange rim, gold face, thick indigo outline.
    c.beginPath();
    c.arc(0, 0, 21, 0, Math.PI * 2);
    c.fillStyle = '#ff8f1f';
    c.fill();
    c.strokeStyle = '#201c48';
    c.lineWidth = 4;
    c.stroke();

    c.beginPath();
    c.arc(0, 0, 16.5, 0, Math.PI * 2);
    c.fillStyle = '#ffda42';
    c.fill();
    c.strokeStyle = '#201c48';
    c.lineWidth = 2.5;
    c.stroke();

    // Coral lower rim and peach upper highlight, kept inside the face.
    c.beginPath();
    c.arc(0, 0, 13.2, Math.PI * 0.28, Math.PI * 0.72);
    c.strokeStyle = '#ff485c';
    c.lineWidth = 3;
    c.stroke();

    c.beginPath();
    c.arc(0, 0, 13.2, Math.PI * 1.05, Math.PI * 1.45);
    c.strokeStyle = '#ffd9a8';
    c.lineWidth = 3;
    c.stroke();

    // Chunky lightning bolt, y-down, centred in the token.
    c.beginPath();
    c.moveTo(5, -14.5);
    c.lineTo(-7, 1.5);
    c.lineTo(-1.2, 1.5);
    c.lineTo(-4.5, 14);
    c.lineTo(7, -2.5);
    c.lineTo(1.2, -2.5);
    c.closePath();
    c.fillStyle = '#ffec59';
    c.fill();
    c.strokeStyle = '#201c48';
    c.lineWidth = 3.5;
    c.stroke();

    // White facet along the bolt's left diagonal.
    c.beginPath();
    c.moveTo(2.8, -11.5);
    c.lineTo(-4.8, 0.8);
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 2.5;
    c.stroke();

    // Gentle glints: slow scale/alpha pulse, token stays centred.
    sparkle(11, -11, 5.5 * (0.88 + 0.12 * glint), 0.8 + 0.2 * glint);
    sparkle(-11.5, 10.5, 3.2 * (0.88 + 0.12 * glint2), 0.7 + 0.2 * glint2);
  } finally {
    c.restore();
  }
}
