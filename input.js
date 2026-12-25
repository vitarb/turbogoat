// One lift signal across keyboard, pen, mouse and touch.
export function bindInput(canvas, actions) {
  const held = new Set();
  function press(id) {
    if (!held.size) actions.press();
    held.add(id);
  }

  function release(id) {
    if (held.delete(id) && !held.size) actions.release();
  }

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
    switch (e.code) {
      case 'ArrowUp':
      case 'Space':
      case 'KeyW':
        e.preventDefault();
        if (!e.repeat) press(e.code);
        break;
      case 'Escape':
      case 'KeyP':
        if (!e.repeat) actions.pause();
        break;
      case 'KeyR':
        if (!e.repeat) actions.restart();
        break;
      case 'KeyM':
        if (!e.repeat && actions.mute) actions.mute();
        break;
    }
  });
  window.addEventListener('keyup', (e) => release(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    press(e.pointerId);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, (e) => release(e.pointerId));
  }

  function reset() {
    held.clear();
    actions.blur();
  }
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
}
