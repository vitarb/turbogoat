import { LENGTH, bolts, ice } from './course.js';

export const DT = 1 / 120;
export const Y_MIN = 135;
export const Y_MAX = 545;
export const GRAVITY = 1450;
export const LIFT_ACCEL = -1650;
export const MAX_VY = 490;
export const SPEED_MIN = 425;
export const SPEED_MAX = 510;
export const TURBO_SPEED = 730;
export const BOLT_RADIUS = 57;
const BOLT_RADIUS_SQ = BOLT_RADIUS * BOLT_RADIUS;
const BOLT_SCORE = 100;
export const CHARGE_TARGET = 6;
export const TURBO_DURATION = 2.2;
export const ICE_BASE_Y = 590;
export const ICE_HALF_W = 53;
export const GOAT_HALF_H = 25;
export const SMASH_SCORE = 250;
const IMMUNE_DURATION = 1.6;

export function createGame() {
  return {
    d: 0,
    y: 420,
    vy: 0,
    t: 0,
    charge: 0,
    turbo: 0,
    hearts: 3,
    immune: 0,
    score: 0,
    status: 'playing',
    taken: new Set(),
    broken: new Set(),
  };
}

export function step(s, lift) {
  if (s.status !== 'playing') return [];

  const events = [];
  let inTurbo = s.turbo > 0;
  let immune = s.immune > 0;

  if (s.turbo > 0) s.turbo = s.turbo - DT > 1e-9 ? s.turbo - DT : 0;
  if (s.immune > 0) s.immune = s.immune - DT > 1e-9 ? s.immune - DT : 0;
  s.t += DT;

  const progress = Math.min(1, Math.max(0, s.d / LENGTH));
  const speed = inTurbo ? TURBO_SPEED : SPEED_MIN + (SPEED_MAX - SPEED_MIN) * progress;
  s.d += speed * DT;

  s.vy += (lift ? LIFT_ACCEL : GRAVITY) * DT;
  if (s.vy > MAX_VY) s.vy = MAX_VY;
  else if (s.vy < -MAX_VY) s.vy = -MAX_VY;

  s.y += s.vy * DT;
  if (s.y <= Y_MIN) {
    s.y = Y_MIN;
    if (s.vy < 0) s.vy = 0;
  } else if (s.y >= Y_MAX) {
    s.y = Y_MAX;
    if (s.vy > 0) s.vy = 0;
  }

  for (let i = 0; i < bolts.length; i++) {
    if (s.taken.has(i)) continue;
    const b = bolts[i];
    const dx = b.x - s.d;
    if (dx > BOLT_RADIUS) break;
    if (dx < -BOLT_RADIUS) continue;
    const dy = b.y - s.y;
    if (dx * dx + dy * dy <= BOLT_RADIUS_SQ) {
      s.taken.add(i);
      s.score += BOLT_SCORE;
      events.push({ kind: 'bolt', x: b.x, y: b.y });
      if (!inTurbo) {
        s.charge += 1;
        if (s.charge >= CHARGE_TARGET) {
          s.charge = 0;
          s.turbo = TURBO_DURATION;
          inTurbo = true;
          events.push({ kind: 'turbo', x: s.d, y: s.y });
        }
      }
    }
  }

  for (let i = 0; i < ice.length; i++) {
    if (s.broken.has(i)) continue;
    const obs = ice[i];
    const dx = obs.x - s.d;
    if (dx >= ICE_HALF_W) break;
    if (dx <= -ICE_HALF_W) continue;
    if (s.y + GOAT_HALF_H > ICE_BASE_Y - obs.h) {
      if (inTurbo) {
        s.broken.add(i);
        s.score += SMASH_SCORE;
        events.push({ kind: 'smash', x: obs.x, y: ICE_BASE_Y - obs.h / 2 });
      } else if (!immune) {
        s.broken.add(i);
        s.hearts -= 1;
        s.charge = 0;
        s.immune = IMMUNE_DURATION;
        immune = true;
        events.push({ kind: 'hit', x: obs.x, y: ICE_BASE_Y - obs.h / 2 });
        if (s.hearts <= 0) {
          s.hearts = 0;
          s.status = 'lost';
          break;
        }
      }
    }
  }

  if (s.status === 'playing' && s.d >= LENGTH) {
    s.d = LENGTH;
    s.status = 'won';
  }

  return events;
}
