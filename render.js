import { drawGoat } from './art/goat.js';
import { drawRocket } from './art/rocket.js';
import { drawSky } from './art/sky.js';
import { drawClouds } from './art/clouds.js';
import { drawPeaks } from './art/peaks.js';
import { drawGondola } from './art/gondola.js';
import { drawForest } from './art/forest.js';
import { drawSnow } from './art/snow.js';
import { drawFlags } from './art/flags.js';
import { drawBolt } from './art/bolt.js';
import { drawIce } from './art/ice.js';
import { drawWind } from './art/wind.js';
import { drawFinish } from './art/finish.js';
import { drawBurst } from './art/burst.js';
import { drawEmblem } from './art/emblem.js';
import { ice, bolts, LENGTH } from './course.js';

import { CHARGE_TARGET, TURBO_DURATION, SMASH_SCORE, ICE_BASE_Y } from './game.js';

const ink = '#201c48',
  gold = '#ffdc45',
  cyan = '#59fff9';
const playerX = 265;

export function setIcon() {
  const icon = document.createElement('canvas');
  icon.width = icon.height = 110;
  const c = icon.getContext('2d');
  c.translate(55, 55);
  drawEmblem(c);
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = icon.toDataURL();
  document.head.append(link);
}

function rider(c, x, y, t, angle, size, lift, turbo) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  drawGoat(c, t, lift > 0.5, turbo);
  c.translate(-28, -6);
  drawRocket(c, t, lift, turbo);
  c.restore();
}

function text(c, value, x, y, size, color = 'white', align = 'center') {
  c.font = size + 'px Race';
  c.textAlign = align;
  c.lineJoin = 'round';
  c.lineWidth = size * 0.16;
  c.strokeStyle = ink;
  c.strokeText(value, x, y);
  c.fillStyle = color;
  c.fillText(value, x, y);
}

function bar(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, h / 2);
  c.fill();
}

function hud(c, s, demo, best) {
  text(c, String(s.score).padStart(5, '0'), 34, 72, 60, 'white', 'left');
  for (let i = 0; i < 3; i++) {
    const x = 207 + i * 44;
    c.beginPath();
    c.moveTo(x, 70);
    c.bezierCurveTo(x - 40, 42, x - 9, 28, x, 43);
    c.bezierCurveTo(x + 9, 28, x + 40, 42, x, 70);
    c.closePath();
    c.fillStyle = i < s.hearts ? '#ff485c' : '#716892';
    c.strokeStyle = ink;
    c.lineWidth = 7;
    c.stroke();
    c.fill();
  }
  bar(c, 380, 42, 455, 20, ink);
  const p = s.d / LENGTH;
  bar(c, 385, 47, Math.max(10, p * 445), 10, gold);
  c.save();
  c.translate(393 + p * 428, 52);
  c.scale(0.54, 0.54);
  drawEmblem(c, s.d, s.t);
  c.restore();
  text(c, Math.floor(p * 100) + '%', 852, 66, 42, 'white', 'left');
  text(c, s.t.toFixed(2) + ' s', 1076, 70, 51, 'white', 'right');
  text(c, demo ? 'DEMO' : 'BEST  ' + best, 40, 683, 35, 'white', 'left');
  text(c, 'TURBO', 464, 685, 40, s.turbo ? cyan : gold, 'right');
  for (let i = 0; i < CHARGE_TARGET; i++) {
    c.save();
    c.translate(495 + i * 57, 659);
    c.transform(1, 0, -0.28, 1, 0, 0);
    c.fillStyle = s.turbo ? cyan : i < s.charge ? gold : '#655f8b';
    c.fillRect(0, 0, 49, 24);
    c.restore();
  }
  if (s.turbo) {
    text(c, 'SMASH!', 845, 685, 40, cyan, 'left');
    bar(c, 489, 690, (336 * s.turbo) / TURBO_DURATION, 5, cyan);
  } else text(c, s.charge + '/' + CHARGE_TARGET, 845, 685, 35, 'white', 'left');
}

export function render(c, s, titleTime, lift, demo, effects, best, fxTime = null) {
  const title = titleTime !== null;
  const d = title ? titleTime * 110 : s.d;
  const t = title ? titleTime : (fxTime ?? s.t);
  const turbo = !title && s.turbo > 0;

  let shakeX = 0,
    shakeY = 0,
    hitFlash = 0;
  if (!title) {
    for (const { kind, time } of effects) {
      const age = t - time;
      if (age < 0) continue;
      if (kind === 'hit' && age < 0.24) {
        const amp = (1 - age / 0.24) * 9;
        shakeX += Math.sin(age * 95) * amp;
        shakeY += Math.cos(age * 115) * amp * 0.7;
        if (age < 0.18) hitFlash = Math.max(hitFlash, 0.18 - age);
      } else if (kind === 'smash' && age < 0.16) {
        const amp = (1 - age / 0.16) * 5.5;
        shakeX += Math.cos(age * 110) * amp;
        shakeY += Math.sin(age * 130) * amp * 0.6;
      }
    }
  }

  c.save();
  if (shakeX || shakeY) {
    c.translate(640 + shakeX, 360 + shakeY);
    c.scale(1.016, 1.016);
    c.translate(-640, -360);
  }
  drawSky(c, d, t);
  drawClouds(c, d, t);
  drawPeaks(c, d, t);
  c.save();
  c.translate(0, 60);
  drawGondola(c, d, t);
  c.restore();
  c.fillStyle = '#ffccca44';
  c.fillRect(0, 0, 1280, 590);
  drawForest(c, d, t);
  drawFlags(c, d, t);
  drawSnow(c, d);
  drawWind(c, d, t, turbo);
  c.fillStyle = '#201c48c8';
  c.fillRect(0, 623, 1280, 97);
  if (title) {
    rider(c, 948, 306 + Math.sin(t * 2.7) * 14, t, -0.21 + 0.04 * Math.cos(t * 2), 3.6, 1, false);
    c.restore();
    return;
  }
  const left = d - playerX;
  if (LENGTH - left < 1430) {
    c.save();
    c.translate(LENGTH - left, 0);
    drawFinish(c, t);
    c.restore();
  }
  ice.forEach(({ x, h }, i) => {
    if (s.broken.has(i) || x - left < -50 || x - left > 1330) return;
    c.save();
    c.translate(x - left, ICE_BASE_Y);
    drawIce(c, h, t);
    c.restore();
  });
  bolts.forEach(({ x, y }, i) => {
    if (s.taken.has(i) || x - left < -50 || x - left > 1330) return;
    c.save();
    c.translate(x - left, y);
    drawBolt(c, t + i * 0.2);
    c.restore();
  });
  if (turbo) {
    const glow = c.createRadialGradient(playerX, s.y, 30, playerX, s.y, 100);
    glow.addColorStop(0, cyan);
    glow.addColorStop(1, '#59fff900');
    c.fillStyle = glow;
    c.fillRect(playerX - 100, s.y - 100, 200, 200);
  }
  c.save();
  c.beginPath();
  c.rect(0, 90, 1280, 530);
  c.clip();
  for (const { kind, x, y, time } of effects) {
    const age = t - time;
    if (age < 0 || age > 0.6) continue;
    if (kind === 'turbo') {
      const alpha = Math.max(0, 1 - age / 0.6);
      const anchorY = Math.max(185, Math.min(505, y < 220 ? y + 85 : y - 70));
      c.save();
      c.globalAlpha = alpha;
      text(c, 'TURBO!', playerX + 18, anchorY - age * 65, 46, cyan);
      c.restore();
      continue;
    }
    c.save();
    c.translate(x - left, y);
    const scale = kind === 'bolt' ? 0.68 : 0.82;
    c.scale(scale, scale);
    drawBurst(c, age, kind, x);
    if (kind === 'smash') {
      c.globalAlpha = Math.max(0, 1 - age / 0.6);
      text(c, '+' + SMASH_SCORE, 0, -90 - age * 80, 50, cyan);
    }
    c.restore();
  }
  c.restore();
  if (s.immune && Math.sin(t * 32) > 0) c.globalAlpha = 0.44;
  rider(c, playerX, s.y, t, s.vy * 0.00055, 1, lift, turbo);
  c.globalAlpha = 1;
  c.restore();
  if (hitFlash > 0) {
    c.fillStyle = 'rgba(255,42,75,' + hitFlash + ')';
    c.fillRect(0, 0, 1280, 720);
  }
  hud(c, s, demo, best);
}
