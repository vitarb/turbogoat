import { LENGTH, bolts, ice } from './course.js';

import {
  DT,
  Y_MIN,
  Y_MAX,
  GRAVITY,
  LIFT_ACCEL,
  MAX_VY,
  SPEED_MIN,
  SPEED_MAX,
  TURBO_SPEED,
  ICE_BASE_Y,
  ICE_HALF_W,
  GOAT_HALF_H,
} from './game.js';

// Tuned feedback parameters
const LOOKAHEAD = 0.12;
const KP = 8.0;
const SAFETY_MARGIN = 10;
const SAFETY_DELAY = 0.03;
const SMASH_LEAD = 260;
const SMASH_DEPTH = 8;
const SMASH_TURBO_MARGIN = 0.1;
const MAX_BOLT_GAP = 68;
const DROP_BIAS = 40;
const PULL_VY = 340;
const BOLT_RELEASE_DX = 38;

function minYWithLift(y, vy, dt) {
  if (dt <= 0) return y;
  if (vy <= -MAX_VY) return Math.max(Y_MIN, y - MAX_VY * dt);
  const tToCap = (-MAX_VY - vy) / LIFT_ACCEL;
  if (dt <= tToCap) {
    return Math.max(Y_MIN, y + vy * dt + 0.5 * LIFT_ACCEL * dt * dt);
  }
  const yCap = y + vy * tToCap + 0.5 * LIFT_ACCEL * tToCap * tToCap;
  return Math.max(Y_MIN, yCap - MAX_VY * (dt - tToCap));
}

function timeToReach(d0, d1, turboRem) {
  const dist = d1 - d0;
  if (dist <= 0) return 0;
  if (turboRem > 0) {
    const turboDist = turboRem * TURBO_SPEED;
    if (dist <= turboDist) return dist / TURBO_SPEED;
    const rem = dist - turboDist;
    const mid = Math.min(LENGTH, d0 + turboDist + rem * 0.5);
    return turboRem + rem / (SPEED_MIN + (SPEED_MAX - SPEED_MIN) * (mid / LENGTH));
  }
  const mid = Math.min(LENGTH, d0 + dist * 0.5);
  return dist / (SPEED_MIN + (SPEED_MAX - SPEED_MIN) * (mid / LENGTH));
}

export function pilot(s) {
  if (!s || s.status !== 'playing') return false;

  const progress = Math.min(1, Math.max(0, s.d / LENGTH));
  const inTurbo = s.turbo > 0;
  const speed = inTurbo ? TURBO_SPEED : SPEED_MIN + (SPEED_MAX - SPEED_MIN) * progress;

  // 1. Track upcoming untaken bolt arc via interpolated lookahead target
  const targetX = s.d + speed * LOOKAHEAD;
  let prev = null;
  let next = null;
  for (let i = 0; i < bolts.length; i++) {
    if (s.taken.has(i)) continue;
    const b = bolts[i];
    if (b.x < s.d - 12) continue;
    if (b.x <= targetX) prev = b;
    else {
      next = b;
      break;
    }
  }

  let targetY = 300;
  let targetVy = 0;
  if (prev && next) {
    const span = Math.max(1, next.x - prev.x);
    const u = (targetX - prev.x) / span;
    targetY = prev.y + (next.y - prev.y) * u;
    targetVy = ((next.y - prev.y) / span) * speed;
  } else if (next) {
    targetY = next.y;
    targetVy = ((next.y - s.y) / Math.max(1, next.x - s.d)) * speed * 0.5;
  } else if (prev) {
    targetY = prev.y;
  }

  // 2. While in turbo, swoop through reachable ice spires for bonus smashes
  let smashingIdx = -1;
  if (inTurbo) {
    for (let i = 0; i < ice.length; i++) {
      if (s.broken.has(i)) continue;
      const obs = ice[i];
      const dx = obs.x - s.d;
      if (dx < -ICE_HALF_W + 4) continue;
      if (dx > SMASH_LEAD) break;
      const tPass = (dx + ICE_HALF_W - 6) / TURBO_SPEED;
      if (tPass > s.turbo - SMASH_TURBO_MARGIN) continue;

      const dangerY = ICE_BASE_Y - obs.h - GOAT_HALF_H;
      const smashY = Math.min(Y_MAX - 8, dangerY + SMASH_DEPTH);

      let bolt = null;
      for (let j = 0; j < bolts.length; j++) {
        if (s.taken.has(j)) continue;
        const b = bolts[j];
        if (b.x > obs.x + 60) break;
        if (b.x >= obs.x - 60) {
          bolt = b;
          break;
        }
      }
      if (bolt && dangerY - bolt.y > MAX_BOLT_GAP) continue;

      smashingIdx = i;
      if (bolt) {
        if (s.d >= bolt.x - BOLT_RELEASE_DX && s.y >= bolt.y + DROP_BIAS - 20 && s.y <= dangerY + 6) {
          return false;
        }
        targetY = Math.min(smashY, bolt.y + DROP_BIAS);
        targetVy = Math.max(targetVy, PULL_VY * 0.5);
      } else if (dx < 110 && s.y <= dangerY + 4) {
        return false;
      } else {
        targetY = smashY;
        targetVy = PULL_VY;
      }
      break;
    }
  }

  targetY = Math.max(Y_MIN + 8, Math.min(Y_MAX - 8, targetY));

  // 3. Safety shield: guarantee climb clearance over ice not covered by turbo
  const dropVy = Math.min(MAX_VY, s.vy + GRAVITY * DT);
  const dropY = Math.min(Y_MAX, s.y + dropVy * DT);
  for (let i = 0; i < ice.length; i++) {
    if (s.broken.has(i) || i === smashingIdx) continue;
    const obs = ice[i];
    if (obs.x + ICE_HALF_W <= s.d) continue;
    if (obs.x - s.d > 900) break;

    const tEnter = timeToReach(s.d, obs.x - ICE_HALF_W, s.turbo);
    const tExit = timeToReach(s.d, obs.x + ICE_HALF_W, s.turbo);
    if (inTurbo && tExit < s.turbo - 0.1) continue;

    const safeY = ICE_BASE_Y - obs.h - GOAT_HALF_H - SAFETY_MARGIN;
    if (obs.x - ICE_HALF_W <= s.d) {
      if (s.y > safeY || s.vy > 0) return true;
    } else if (minYWithLift(dropY, dropVy, Math.max(0, tEnter - DT - SAFETY_DELAY)) > safeY) {
      return true;
    }
  }

  // 4. Proportional-velocity feedback toward target arc
  const desiredVy = Math.max(-MAX_VY, Math.min(MAX_VY, targetVy + (targetY - s.y) * KP));
  return s.vy > desiredVy;
}
