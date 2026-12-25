import { createGame, step, DT } from './game.js';
import { pilot } from './demo.js';
import { bindInput } from './input.js';
import { render, setIcon } from './render.js';
import { LENGTH } from './course.js';
import {
  isMuted,
  toggleMute,
  unlockAudio,
  playBolt,
  playTurbo,
  playSmash,
  playHit,
  playWin,
  playLose,
} from './audio.js';

const medals = [
  ['Bronze', 2000],
  ['Silver', 4000],
  ['Gold', 6000],
];
const RESULT_LOCKOUT_MS = 450;
const OUTRO_WIN_S = 0.25;
const OUTRO_LOSE_S = 0.38;

const el = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
ctx.scale(canvas.width / 1280, canvas.height / 720);
setIcon();

let game = createGame();
let mode,
  demo = false,
  holding = false,
  newBest = false;
let thrust = 0,
  clock = 0,
  fxClock = 0,
  outroLeft = 0,
  resultShownAt = 0,
  accumulator = 0,
  lastFrame,
  effects = [];
let best = 0;
try {
  best = Number(localStorage.getItem('turbogoat-best')) || 0;
} catch {}

function syncMuteIcon() {
  const muted = isMuted();
  const btn = el('mute');
  btn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  btn.setAttribute('aria-pressed', String(muted));
  btn.innerHTML = muted
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a9.5 9.5 0 010 14"/></svg>';
}
syncMuteIcon();

function show(next) {
  mode = next;
  const title = mode === 'title',
    racing = mode === 'race',
    outro = mode === 'outro';
  el('menu').hidden = !title;
  el('tips').hidden = !title;
  el('result').hidden = title || racing || outro;
  el('pause').hidden = !racing;
  el('mute').hidden = !title && !racing;
  if (title || racing || outro) return;
  const paused = mode === 'paused';
  if (!paused) resultShownAt = performance.now();
  el('again').textContent = paused ? 'Resume' : demo ? 'Your turn' : 'Fly again';
  const rank = (medals.findLast(([, goal]) => game.score >= goal)?.[0] ?? 'Finish') + '!';
  document.querySelector('h2').textContent = paused ? 'Paused' : mode === 'won' ? rank : 'Wipeout!';
  el('medals').hidden = paused;
  const medalLine = medals
    .map(([name, goal]) => name + ' ' + goal.toLocaleString('en-US'))
    .join('   /   ');
  el('medals').textContent = newBest ? 'NEW BEST!   ·   ' + medalLine : medalLine;
  el('stats').textContent = [
    demo ? 'DEMO' : 'RUN',
    game.score.toLocaleString('en-US') + ' PTS',
    Math.floor((game.d / LENGTH) * 100) + '%',
    game.t.toFixed(2) + ' s',
  ].join('  ·  ');
}

function start(auto = false) {
  unlockAudio();
  demo = auto;
  newBest = false;
  game = createGame();
  thrust = 0;
  fxClock = 0;
  outroLeft = 0;
  effects = [];
  accumulator = 0;
  show('race');
}

function pause() {
  if (mode === 'race') show('paused');
  else if (mode === 'paused') show('race');
}

el('play').onclick = () => start();
el('demo').onclick = () => start(true);
el('pause').onclick = pause;
el('mute').onclick = () => {
  toggleMute();
  syncMuteIcon();
};
el('home').onclick = () => show('title');
el('again').onclick = () => (mode === 'paused' ? pause() : start());
document.addEventListener('click', (e) => {
  if (e.target instanceof HTMLButtonElement) e.target.blur();
});

bindInput(canvas, {
  press() {
    unlockAudio();
    holding = true;
    if (mode === 'outro') return;
    if ((mode === 'won' || mode === 'lost') && performance.now() - resultShownAt < RESULT_LOCKOUT_MS) {
      return;
    }
    if (mode === 'paused') pause();
    else if (mode !== 'race' || demo) start();
  },
  release() {
    holding = false;
  },
  pause,
  restart() {
    if (mode !== 'outro') start();
  },
  mute() {
    toggleMute();
    syncMuteIcon();
  },
  blur() {
    holding = false;
    if (mode === 'race') pause();
  },
});

function tick() {
  const lift = demo ? pilot(game) : holding;
  thrust += (Number(lift) - thrust) * 0.14;
  const events = step(game, lift);
  const triggeredTurbo = events.some((e) => e.kind === 'turbo');
  for (const event of events) {
    effects.push({ ...event, time: game.t });
    if (event.kind === 'bolt' && !triggeredTurbo) playBolt(game.charge, game.turbo > 0);
    else if (event.kind === 'turbo') playTurbo();
    else if (event.kind === 'smash') playSmash();
    else if (event.kind === 'hit') playHit();
  }
  fxClock = game.t;
  while (effects.length && fxClock - effects[0].time > 0.6) effects.shift();
  if (game.status !== 'playing') {
    if (!demo && game.score > best) {
      best = game.score;
      newBest = true;
      try {
        localStorage.setItem('turbogoat-best', String(best));
      } catch {}
    }
    if (game.status === 'won') playWin();
    else playLose();
    outroLeft = game.status === 'won' ? OUTRO_WIN_S : OUTRO_LOSE_S;
    show('outro');
  }
}

function frame(now) {
  const elapsed = Math.min((now - (lastFrame ?? now)) / 1000, 0.1);
  lastFrame = now;
  if (mode !== 'title' && mode !== 'race' && mode !== 'outro') {
    requestAnimationFrame(frame);
    return;
  }
  if (mode === 'title') clock += elapsed;
  if (mode === 'race') {
    accumulator += elapsed;
    while (accumulator >= DT && mode === 'race') {
      accumulator -= DT;
      tick();
    }
  } else if (mode === 'outro') {
    fxClock += elapsed;
    while (effects.length && fxClock - effects[0].time > 0.6) effects.shift();
    outroLeft -= elapsed;
    if (outroLeft <= 0) show(game.status);
  }
  render(ctx, game, mode === 'title' ? clock : null, thrust, demo, effects, best, fxClock);
  requestAnimationFrame(frame);
}

await Promise.allSettled(
  ['Display', 'Label', 'Race'].map((font) => document.fonts.load('24px ' + font))
);
show('title');
requestAnimationFrame(frame);
