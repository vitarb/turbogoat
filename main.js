import { createGame, step, DT } from './game.js';
import { pilot } from './demo.js';
import { bindInput } from './input.js';
import { render, setIcon } from './render.js';
import { LENGTH } from './course.js';

const medals = [
  ['Bronze', 2000],
  ['Silver', 4000],
  ['Gold', 6000],
];
const el = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
ctx.scale(canvas.width / 1280, canvas.height / 720);
setIcon();

let game = createGame();
let mode,
  demo = false,
  holding = false;
let thrust = 0,
  clock = 0,
  accumulator = 0,
  lastFrame,
  effects = [];
let best = 0;
try {
  best = Number(localStorage.getItem('turbogoat-best')) || 0;
} catch {}

function show(next) {
  mode = next;
  const title = mode === 'title',
    racing = mode === 'race';
  el('menu').hidden = !title;
  el('tips').hidden = !title;
  el('result').hidden = title || racing;
  el('pause').hidden = !racing;
  if (title || racing) return;
  const paused = mode === 'paused';
  el('again').textContent = paused ? 'Resume' : demo ? 'Your turn' : 'Fly again';
  const rank = (medals.findLast(([, goal]) => game.score >= goal)?.[0] ?? 'Finish') + '!';
  document.querySelector('h2').textContent = paused ? 'Paused' : mode === 'won' ? rank : 'Wipeout!';
  el('medals').hidden = paused;
  el('medals').textContent = medals
    .map(([name, goal]) => name + ' ' + goal.toLocaleString('en-US'))
    .join('   /   ');
  el('stats').textContent = [
    demo ? 'Demo' : 'Run',
    game.score + ' pts',
    Math.floor((game.d / LENGTH) * 100) + '%',
    game.t.toFixed(2) + ' s',
  ].join('  ·  ');
}

function start(auto = false) {
  demo = auto;
  game = createGame();
  thrust = 0;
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
el('home').onclick = () => show('title');
el('again').onclick = () => (mode === 'paused' ? pause() : start());
document.addEventListener('click', (e) => {
  if (e.target instanceof HTMLButtonElement) e.target.blur();
});

bindInput(canvas, {
  press() {
    holding = true;
    if (mode === 'paused') pause();
    else if (mode !== 'race' || demo) start();
  },
  release() {
    holding = false;
  },
  pause,
  restart() {
    start();
  },
  blur() {
    holding = false;
    if (mode === 'race') pause();
  },
});

function tick() {
  const lift = demo ? pilot(game) : holding;
  thrust += (Number(lift) - thrust) * 0.14;
  for (const event of step(game, lift)) effects.push({ ...event, time: game.t });
  while (effects.length && game.t - effects[0].time > 0.6) effects.shift();
  if (game.status !== 'playing') {
    if (!demo && game.score > best) {
      best = game.score;
      try {
        localStorage.setItem('turbogoat-best', String(best));
      } catch {}
    }
    show(game.status);
  }
}

function frame(now) {
  const elapsed = Math.min((now - (lastFrame ?? now)) / 1000, 0.1);
  lastFrame = now;
  if (mode !== 'title' && mode !== 'race') {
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
  }
  render(ctx, game, mode === 'title' ? clock : null, thrust, demo, effects, best);
  requestAnimationFrame(frame);
}

await Promise.all(['Display', 'Label', 'Race'].map((font) => document.fonts.load('24px ' + font)));
show('title');
requestAnimationFrame(frame);
