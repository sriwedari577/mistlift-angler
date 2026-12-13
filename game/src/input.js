// input.js — mouse aim/press and keyboard, converted into canvas space.
export function attachInput(canvas, state, handlers) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (1280 / rect.width),
      y: (event.clientY - rect.top) * (720 / rect.height),
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    state.pointer.x = p.x; state.pointer.y = p.y;
    handlers.move(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const p = toCanvas(event);
    state.pointer.x = p.x; state.pointer.y = p.y; state.pointer.down = true;
    handlers.press(p.x, p.y);
  });
  window.addEventListener('pointerup', (event) => {
    const p = toCanvas(event);
    state.pointer.down = false;
    handlers.release(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (event.repeat) return;
    state.keys[event.code] = true;
    handlers.key(event.code, true);
  });
  window.addEventListener('keyup', (event) => {
    state.keys[event.code] = false;
    handlers.key(event.code, false);
  });
}
export function hitButton(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}
