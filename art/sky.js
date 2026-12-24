export function drawSky(c, d, t) {
  c.save();
  const dist = d || 0;
  const time = t || 0;
  const W = 1280, H = 720;
  const CX = 947, CY = 260, R = 110;

  // Full-bleed sunset gradient: lavender -> peach pink -> butter yellow at horizon.
  const sky = c.createLinearGradient(0, 0, 0, 440);
  sky.addColorStop(0, '#8276de');
  sky.addColorStop(0.5, '#ff9a95');
  sky.addColorStop(1, '#ffe498');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);

  // Tiny deterministic sparkle stars, drifting left with slow parallax.
  const stars = [
    [72, 58, 7], [188, 124, 5], [318, 44, 6], [442, 96, 4],
    [560, 36, 7], [684, 118, 5], [798, 52, 6], [1118, 70, 7],
    [1224, 138, 5], [96, 188, 5], [256, 232, 4], [386, 178, 6],
    [512, 214, 5], [628, 170, 4], [1076, 168, 6], [1190, 244, 4],
  ];
  const colors = ['#ffffff', '#ffda42', '#ff485c'];
  for (let i = 0; i < stars.length; i++) {
    const x = (((stars[i][0] - dist * 0.06) % W) + W) % W;
    const y = stars[i][1];
    const r = stars[i][2] * (0.75 + 0.25 * Math.sin(time * 2.2 + i * 1.7));
    c.fillStyle = colors[i % 3];
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r * 0.32, y - r * 0.32);
    c.lineTo(x + r, y);
    c.lineTo(x + r * 0.32, y + r * 0.32);
    c.lineTo(x, y + r);
    c.lineTo(x - r * 0.32, y + r * 0.32);
    c.lineTo(x - r, y);
    c.lineTo(x - r * 0.32, y - r * 0.32);
    c.closePath();
    c.fill();
  }

  // Luminous halo.
  const halo = c.createRadialGradient(CX, CY, R * 0.8, CX, CY, 175);
  halo.addColorStop(0, 'rgba(255,218,66,0.38)');
  halo.addColorStop(0.55, 'rgba(255,218,66,0.14)');
  halo.addColorStop(1, 'rgba(255,218,66,0)');
  c.fillStyle = halo;
  c.beginPath();
  c.arc(CX, CY, 175, 0, Math.PI * 2);
  c.fill();

  // Huge pale-yellow sun.
  c.fillStyle = '#fff3a3';
  c.beginPath();
  c.arc(CX, CY, R, 0, Math.PI * 2);
  c.fill();

  // Retro sunset stripes: lower-half gaps, thickening downward, cut with sky gradient.
  c.fillStyle = sky;
  const gaps = [[286, 6], [307, 9], [329, 13], [350, 17]];
  for (let i = 0; i < gaps.length; i++) {
    const y = gaps[i][0], h = gaps[i][1];
    const dy = y + h / 2 - CY;
    const half = Math.sqrt(Math.max(0, R * R - dy * dy));
    c.fillRect(CX - half, y, half * 2, h);
  }

  c.restore();
}
