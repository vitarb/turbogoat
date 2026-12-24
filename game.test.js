import { pilot } from './demo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  step,
  DT,
  Y_MIN,
  Y_MAX,
  ICE_BASE_Y,
  ICE_HALF_W,
  GOAT_HALF_H,
  BOLT_RADIUS,
} from './game.js';
import * as course from './course.js';
import { LENGTH, bolts, ice } from './course.js';

function near(actual, expected, eps = 1e-9, msg) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    msg ?? `expected ${actual} to be within ${eps} of ${expected}`
  );
}

// Compute pre-step d so one non-turbo step lands at targetD.
function preStepD(targetD) {
  return (targetD - 425 * DT) / (1 + (85 * DT) / LENGTH);
}

// Place state so one step with lift=false lands at exact (targetD, targetY) with vy=0.
function placeForStep(s, targetD, targetY, { inTurbo = false } = {}) {
  s.d = inTurbo ? targetD - 730 * DT : preStepD(targetD);
  s.y = targetY;
  s.vy = -1450 * DT;
}

// --- Course contract ---

test('course exports match contract with sorted arrays and no overhead obstacles', () => {
  assert.deepEqual(Object.keys(course).sort(), ['LENGTH', 'bolts', 'ice']);
  assert.equal(LENGTH, 12000);
  assert.ok(Array.isArray(bolts) && bolts.length >= 6);
  assert.ok(Array.isArray(ice) && ice.length >= 3);

  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i];
    assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y));
    assert.ok(b.x > 0 && b.x < LENGTH, `bolt[${i}].x out of bounds: ${b.x}`);
    assert.ok(b.y >= Y_MIN && b.y <= Y_MAX, `bolt[${i}].y out of bounds: ${b.y}`);
    if (i > 0) {
      assert.ok(b.x >= bolts[i - 1].x, `bolts not sorted at index ${i}`);
    }
  }

  for (let i = 0; i < ice.length; i++) {
    const obs = ice[i];
    assert.ok(Number.isFinite(obs.x) && Number.isFinite(obs.h));
    assert.ok(obs.x > 0 && obs.x < LENGTH, `ice[${i}].x out of bounds: ${obs.x}`);
    assert.ok(obs.h > 0 && obs.h < ICE_BASE_Y, `ice[${i}].h out of bounds: ${obs.h}`);
    if (i > 0) {
      assert.ok(obs.x >= ice[i - 1].x, `ice not sorted at index ${i}`);
    }
  }
});

// --- Initial state & isolation ---

test('createGame returns expected initial state and independent instances', () => {
  const a = createGame();
  const b = createGame();

  assert.equal(a.d, 0);
  assert.equal(a.y, 420);
  assert.equal(a.vy, 0);
  assert.equal(a.t, 0);
  assert.equal(a.charge, 0);
  assert.equal(a.turbo, 0);
  assert.equal(a.hearts, 3);
  assert.equal(a.immune, 0);
  assert.equal(a.score, 0);
  assert.equal(a.status, 'playing');
  assert.ok(a.taken instanceof Set && a.taken.size === 0);
  assert.ok(a.broken instanceof Set && a.broken.size === 0);

  a.taken.add(0);
  a.broken.add(0);
  a.score = 100;
  assert.equal(b.taken.size, 0);
  assert.equal(b.broken.size, 0);
  assert.equal(b.score, 0);
});

// --- Vertical physics & clamping ---

test('vertical acceleration and elapsed time follow fixed 1/120 s tick', () => {
  const s = createGame();

  const evLift = step(s, true);
  assert.deepEqual(evLift, []);
  near(s.t, DT);
  near(s.vy, -1650 * DT);
  near(s.y, 420 + -1650 * DT * DT);

  const yAfterLift = s.y;
  const vyAfterLift = s.vy;
  step(s, false);
  near(s.t, 2 * DT);
  near(s.vy, vyAfterLift + 1450 * DT);
  near(s.y, yAfterLift + s.vy * DT);
});

test('vy clamps to +/-490 px/s', () => {
  const up = createGame();
  for (let i = 0; i < 60; i++) {
    up.y = 400; // keep away from ceiling so vy is not zeroed
    step(up, true);
  }
  assert.equal(up.vy, -490);

  const down = createGame();
  for (let i = 0; i < 60; i++) {
    down.y = 300; // keep away from floor so vy is not zeroed
    step(down, false);
  }
  assert.equal(down.vy, 490);
});

test('y clamps to [135, 545] and zeros outward velocity only', () => {
  const top = createGame();
  top.y = Y_MIN + 0.5;
  top.vy = -300;
  step(top, true);
  assert.equal(top.y, Y_MIN);
  assert.equal(top.vy, 0);

  // Releasing at the ceiling accelerates downward immediately
  step(top, false);
  assert.ok(top.vy > 0);
  assert.ok(top.y > Y_MIN);

  // Inward velocity is preserved even while holding lift at the ceiling
  const topInward = createGame();
  topInward.y = Y_MIN;
  topInward.vy = 200;
  step(topInward, true);
  near(topInward.vy, 200 - 1650 * DT);
  assert.ok(topInward.y > Y_MIN);

  const bottom = createGame();
  bottom.y = Y_MAX - 0.5;
  bottom.vy = 300;
  step(bottom, false);
  assert.equal(bottom.y, Y_MAX);
  assert.equal(bottom.vy, 0);

  // Holding lift at the floor accelerates upward immediately
  step(bottom, true);
  assert.ok(bottom.vy < 0);
  assert.ok(bottom.y < Y_MAX);

  // Inward velocity is preserved even while releasing lift at the floor
  const bottomInward = createGame();
  bottomInward.y = Y_MAX;
  bottomInward.vy = -200;
  step(bottomInward, false);
  near(bottomInward.vy, -200 + 1450 * DT);
  assert.ok(bottomInward.y < Y_MAX);
});

// --- Horizontal speed scaling ---

test('horizontal speed scales linearly from 425 to 510 px/s and locks to 730 in turbo', () => {
  const s = createGame();

  // Start: 425 px/s
  step(s, false);
  near(s.d, 425 * DT);

  // Midpoint: 467.5 px/s
  s.d = LENGTH / 2;
  step(s, false);
  near(s.d, LENGTH / 2 + 467.5 * DT);

  // Just before finish: ~510 px/s
  const startNearEnd = LENGTH - 10;
  s.d = startNearEnd;
  step(s, false);
  const expectedNearEnd = 425 + 85 * (startNearEnd / LENGTH);
  near(s.d - startNearEnd, expectedNearEnd * DT);

  // Turbo: 730 px/s regardless of distance
  s.d = 100;
  s.turbo = 1.0;
  step(s, false);
  near(s.d - 100, 730 * DT);

  s.d = LENGTH / 2;
  step(s, false);
  near(s.d - LENGTH / 2, 730 * DT);
});

// --- Bolt collision boundaries & deduplication ---

test('bolt pickup respects 57 px radial boundary and emits world coords', () => {
  const b = bolts[0];
  const eps = 1e-4;

  // Inside horizontal boundary (left and right of bolt center)
  for (const offset of [-(BOLT_RADIUS - eps), BOLT_RADIUS - eps]) {
    const s = createGame();
    placeForStep(s, b.x + offset, b.y);
    const ev = step(s, false);
    assert.deepEqual(ev, [{ kind: 'bolt', x: b.x, y: b.y }]);
    assert.ok(s.taken.has(0));
    assert.equal(s.score, 100);
    assert.equal(s.charge, 1);

    // Already-taken bolt is not collected again
    placeForStep(s, b.x, b.y);
    const ev2 = step(s, false);
    assert.deepEqual(ev2, []);
    assert.equal(s.score, 100);
    assert.equal(s.charge, 1);
  }

  // Outside horizontal boundary
  for (const offset of [-(BOLT_RADIUS + eps), BOLT_RADIUS + eps]) {
    const s = createGame();
    placeForStep(s, b.x + offset, b.y);
    const ev = step(s, false);
    assert.deepEqual(ev, []);
    assert.equal(s.taken.size, 0);
    assert.equal(s.score, 0);
  }

  // Exact vertical boundary (dy = 57 grabs, dy = 57 + eps misses)
  const hitY = createGame();
  placeForStep(hitY, b.x, b.y - BOLT_RADIUS);
  assert.deepEqual(step(hitY, false), [{ kind: 'bolt', x: b.x, y: b.y }]);

  const missY = createGame();
  placeForStep(missY, b.x, b.y - (BOLT_RADIUS + eps));
  assert.deepEqual(step(missY, false), []);

  // Diagonal 3-4-5 triangle with hypotenuse 57 (34.2, 45.6)
  const diagIn = createGame();
  placeForStep(diagIn, b.x - (34.2 - eps), b.y - 45.6);
  assert.equal(step(diagIn, false).length, 1);

  const diagOut = createGame();
  placeForStep(diagOut, b.x - (34.2 + eps), b.y - 45.6);
  assert.deepEqual(step(diagOut, false), []);
});

// --- Charging, turbo activation, score-only bolts & expiration ---

test('6 bolts trigger 2.2s turbo, turbo bolts score only, turbo expires after 264 ticks', () => {
  const s = createGame();

  // First 5 bolts only charge and score
  for (let i = 0; i < 5; i++) {
    const b = bolts[i];
    placeForStep(s, b.x, b.y);
    const ev = step(s, false);
    assert.deepEqual(ev, [{ kind: 'bolt', x: b.x, y: b.y }]);
    assert.equal(s.charge, i + 1);
    assert.equal(s.turbo, 0);
    assert.equal(s.score, (i + 1) * 100);
  }

  // 6th bolt resets charge, activates 2.2s turbo, emits bolt + turbo at world coords
  const b5 = bolts[5];
  placeForStep(s, b5.x, b5.y);
  const ev6 = step(s, false);
  assert.equal(ev6.length, 2);
  assert.deepEqual(ev6[0], { kind: 'bolt', x: b5.x, y: b5.y });
  assert.equal(ev6[1].kind, 'turbo');
  near(ev6[1].x, s.d);
  near(ev6[1].y, s.y);
  assert.equal(s.charge, 0);
  assert.equal(s.turbo, 2.2);
  assert.equal(s.score, 600);

  // Tick 1 of turbo: confirm turbo speed and score-only bolt pickup
  const b6 = bolts[6];
  placeForStep(s, b6.x, b6.y, { inTurbo: true });
  const dBefore = s.d;
  const turboBefore = s.turbo;
  const evTurboBolt = step(s, false);
  near(s.d - dBefore, 730 * DT);
  assert.deepEqual(evTurboBolt, [{ kind: 'bolt', x: b6.x, y: b6.y }]);
  assert.equal(s.score, 700);
  assert.equal(s.charge, 0);
  assert.ok(s.turbo < turboBefore, 'bolt during turbo must not refresh turbo');

  // Tick out the remaining turbo ticks up to tick 263 (last tick still > 0 entering tick 264)
  let turboTicks = 1;
  while (turboTicks < 263) {
    s.d = 50;
    s.y = Y_MIN;
    s.vy = 0;
    const d0 = s.d;
    step(s, false);
    near(s.d - d0, 730 * DT, 1e-9, `tick ${turboTicks + 1} should run at turbo speed`);
    turboTicks++;
  }
  assert.ok(s.turbo > 0, 'turbo should still be active entering its 264th tick');

  // Tick 264: turbo expires to 0 this tick, yet still runs at turbo speed and smashes ice
  const lastTurboIce = ice[0];
  placeForStep(s, lastTurboIce.x, ICE_BASE_Y - lastTurboIce.h, { inTurbo: true });
  const dBefore264 = s.d;
  const ev264 = step(s, false);
  near(s.d - dBefore264, 730 * DT, 1e-9, 'tick 264 should run at turbo speed');
  assert.deepEqual(ev264, [{ kind: 'smash', x: lastTurboIce.x, y: ICE_BASE_Y - lastTurboIce.h / 2 }]);
  assert.equal(s.turbo, 0);
  assert.equal(s.score, 950);

  // Next tick (265) drops back to normal speed and bolts charge again
  s.d = 50;
  step(s, false);
  near(s.d - 50, (425 + 85 * (50 / LENGTH)) * DT);

  const b7 = bolts[7];
  placeForStep(s, b7.x, b7.y);
  const evAfter = step(s, false);
  assert.deepEqual(evAfter, [{ kind: 'bolt', x: b7.x, y: b7.y }]);
  assert.equal(s.charge, 1);
  assert.equal(s.turbo, 0);
  assert.equal(s.score, 1050);
});

// --- Ice collision boundaries ---

test('ice danger boundary is strictly |dx| < 53 and y + 25 > 590 - h', () => {
  const obs = ice[0];
  const dangerY = ICE_BASE_Y - obs.h - GOAT_HALF_H;
  const eps = 1e-4;

  // Outside horizontal bounds (left and right) -> safe
  for (const offset of [-(ICE_HALF_W + eps), ICE_HALF_W + eps]) {
    const s = createGame();
    placeForStep(s, obs.x + offset, dangerY + 10);
    assert.deepEqual(step(s, false), []);
    assert.equal(s.hearts, 3);
    assert.equal(s.broken.size, 0);
  }

  // Strictly at vertical boundary y + 25 === 590 - h -> safe
  {
    const s = createGame();
    placeForStep(s, obs.x, dangerY);
    assert.deepEqual(step(s, false), []);
    assert.equal(s.hearts, 3);
    assert.equal(s.broken.size, 0);
  }

  // Just inside vertical boundary -> hit
  {
    const s = createGame();
    placeForStep(s, obs.x, dangerY + eps);
    const ev = step(s, false);
    assert.deepEqual(ev, [{ kind: 'hit', x: obs.x, y: ICE_BASE_Y - obs.h / 2 }]);
    assert.equal(s.hearts, 2);
    assert.ok(s.broken.has(0));
  }

  // Just inside left and right horizontal edges -> hit
  for (const offset of [-(ICE_HALF_W - eps), ICE_HALF_W - eps]) {
    const s = createGame();
    placeForStep(s, obs.x + offset, dangerY + 10);
    const ev = step(s, false);
    assert.deepEqual(ev, [{ kind: 'hit', x: obs.x, y: ICE_BASE_Y - obs.h / 2 }]);
    assert.equal(s.hearts, 2);
    assert.ok(s.broken.has(0));
  }

  // Exact |dx| === 53 using turbo step? Float check via direct verification:
  // If we shift pre-step position just past boundary in both directions, verify consistency.
  {
    const s = createGame();
    // Pre-position inside ice horizontally and below tip so we also verify broken ice doesn't re-hit
    placeForStep(s, obs.x, dangerY + 20);
    assert.equal(step(s, false).length, 1);
    s.immune = 0;
    placeForStep(s, obs.x, dangerY + 20);
    assert.deepEqual(step(s, false), []);
    assert.equal(s.hearts, 2);
  }
});

// --- Ice hit, charge reset, immunity & expiration ---

test('ice hit resets charge, grants 1.6s immunity (192 ticks), and leaves ice intact while immune', () => {
  const obs0 = ice[0];
  const obs1 = ice[1];
  const s = createGame();
  s.charge = 4;

  // Hit ice[0]
  placeForStep(s, obs0.x, ICE_BASE_Y - obs0.h);
  const ev = step(s, false);
  assert.deepEqual(ev, [{ kind: 'hit', x: obs0.x, y: ICE_BASE_Y - obs0.h / 2 }]);
  assert.equal(s.hearts, 2);
  assert.equal(s.charge, 0);
  assert.equal(s.immune, 1.6);
  assert.ok(s.broken.has(0));

  // Passing through ice[1] while immune deals no damage and leaves ice[1] unbroken
  placeForStep(s, obs1.x, ICE_BASE_Y - obs1.h);
  const immuneBefore = s.immune;
  assert.deepEqual(step(s, false), []);
  assert.equal(s.hearts, 2);
  assert.ok(!s.broken.has(1), 'immune pass must not break ice');
  assert.ok(s.immune < immuneBefore, 'immune pass must not refresh immunity');

  // Tick out through tick 191 so tick 192 is the final immune tick
  let immuneTicks = 1;
  while (immuneTicks < 191) {
    s.d = 50;
    s.y = Y_MIN;
    s.vy = 0;
    step(s, false);
    immuneTicks++;
  }
  assert.ok(s.immune > 0, 'immunity should still be active entering its 192nd tick');

  // Tick 192: immunity expires to 0 this tick, yet still shields against ice[1]
  placeForStep(s, obs1.x, ICE_BASE_Y - obs1.h);
  assert.deepEqual(step(s, false), []);
  assert.equal(s.immune, 0);
  assert.equal(s.hearts, 2);
  assert.ok(!s.broken.has(1));

  // Tick 193: immunity is gone, so ice[1] hits normally
  placeForStep(s, obs1.x, ICE_BASE_Y - obs1.h);
  const ev2 = step(s, false);
  assert.deepEqual(ev2, [{ kind: 'hit', x: obs1.x, y: ICE_BASE_Y - obs1.h / 2 }]);
  assert.equal(s.hearts, 1);
  assert.ok(s.broken.has(1));
  assert.equal(s.immune, 1.6);
});

// --- Turbo smash & immunity override ---

test('turbo smashes ice for +250 without losing hearts and overrides immunity', () => {
  const obs0 = ice[0];
  const obs1 = ice[1];
  const s = createGame();
  s.turbo = 1.0;
  s.hearts = 2;
  s.immune = 0;

  // Normal turbo smash
  placeForStep(s, obs0.x, ICE_BASE_Y - obs0.h, { inTurbo: true });
  const ev = step(s, false);
  assert.deepEqual(ev, [{ kind: 'smash', x: obs0.x, y: ICE_BASE_Y - obs0.h / 2 }]);
  assert.equal(s.score, 250);
  assert.equal(s.hearts, 2);
  assert.ok(s.broken.has(0));

  // Turbo smash while also immune
  s.immune = 1.0;
  placeForStep(s, obs1.x, ICE_BASE_Y - obs1.h, { inTurbo: true });
  const ev2 = step(s, false);
  assert.deepEqual(ev2, [{ kind: 'smash', x: obs1.x, y: ICE_BASE_Y - obs1.h / 2 }]);
  assert.equal(s.score, 500);
  assert.equal(s.hearts, 2);
  assert.ok(s.broken.has(1));
});

// --- Terminal states: win, loss, no final bonus, freeze ---

test('losing 3rd heart transitions to lost and freezes state', () => {
  const obs = ice[0];
  const s = createGame();
  s.hearts = 1;
  s.score = 300;
  s.charge = 2;

  placeForStep(s, obs.x, ICE_BASE_Y - obs.h);
  const ev = step(s, false);
  assert.deepEqual(ev, [{ kind: 'hit', x: obs.x, y: ICE_BASE_Y - obs.h / 2 }]);
  assert.equal(s.hearts, 0);
  assert.equal(s.charge, 0);
  assert.equal(s.status, 'lost');

  const frozen = structuredClone(s);
  assert.deepEqual(step(s, true), []);
  assert.deepEqual(step(s, false), []);
  assert.deepEqual(structuredClone(s), frozen);
});

test('reaching LENGTH wins with d clamped, no final bonus, and freezes state', () => {
  const s = createGame();
  s.d = LENGTH - 1;
  s.y = Y_MIN;
  s.score = 1200;

  const ev = step(s, false);
  assert.deepEqual(ev, []);
  assert.equal(s.d, LENGTH);
  assert.equal(s.status, 'won');
  assert.equal(s.score, 1200);

  const frozen = structuredClone(s);
  assert.deepEqual(step(s, true), []);
  assert.deepEqual(step(s, false), []);
  assert.deepEqual(structuredClone(s), frozen);
});

test('course bolts stay clear of ice danger zones', () => {
  for (let bi = 0; bi < bolts.length; bi++) {
    const b = bolts[bi];
    for (let ii = 0; ii < ice.length; ii++) {
      const obs = ice[ii];
      if (Math.abs(b.x - obs.x) < ICE_HALF_W) {
        assert.ok(
          b.y + GOAT_HALF_H <= ICE_BASE_Y - obs.h,
          `bolt[${bi}] (${b.x},${b.y}) sits inside ice[${ii}] danger zone`
        );
      }
    }
  }
});

// --- Determinism, full real-course run & course immutability ---

test('simulation is deterministic, playable to won, and does not mutate course exports', () => {
  const boltsBefore = structuredClone(bolts);
  const iceBefore = structuredClone(ice);

  function runWithPolicy(policy) {
    const s = createGame();
    const allEvents = [];
    for (let tick = 0; tick < 10000 && s.status === 'playing'; tick++) {
      const ev = step(s, policy(s, tick));
      for (const e of ev) allEvents.push(e);
    }
    return { state: structuredClone(s), events: allEvents };
  }

  // Always releasing lift loses by hitting ice spires
  const fallRun1 = runWithPolicy(() => false);
  const fallRun2 = runWithPolicy(() => false);
  assert.equal(fallRun1.state.status, 'lost');
  assert.deepEqual(fallRun1, fallRun2);

  // Holding lift stays near ceiling and finishes the course cleanly
  const highRun = runWithPolicy(() => true);
  assert.equal(highRun.state.status, 'won');
  assert.equal(highRun.state.d, LENGTH);
  assert.equal(highRun.state.hearts, 3);

  assert.deepEqual(bolts, boltsBefore);
  assert.deepEqual(ice, iceBefore);
});

test('the demo completes a gold run with all hearts using ordinary lift inputs', () => {
  const game = createGame();
  let smashes = 0;
  while (game.status === 'playing' && game.t < 30) {
    const before = structuredClone(game);
    const lift = pilot(game);
    assert.equal(typeof lift, 'boolean');
    assert.deepEqual(game, before);
    for (const e of step(game, lift)) {
      if (e.kind === 'smash') smashes++;
    }
  }
  assert.equal(game.status, 'won');
  assert.equal(game.hearts, 3);
  assert.ok(game.score >= 6000);
  assert.ok(smashes > 0);
});
