export function createInputController(canvas, callbacks) {
  const keys = new Set();
  const input = {
    keys,
    mouse: { x: 0, y: 0, inside: false },
  };

  const keyDown = (event) => {
    keys.add(event.code);
    if (event.code === 'KeyE' && !event.repeat) callbacks.scan?.();
    if (event.code === 'KeyM' && !event.repeat) callbacks.mute?.();
    if (event.code === 'KeyR' && !event.repeat) callbacks.refuel?.();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  };
  const keyUp = (event) => {
    keys.delete(event.code);
  };
  const wheel = (event) => {
    event.preventDefault();
    callbacks.zoom?.(event.deltaY, event.clientX, event.clientY);
  };
  const pointerMove = (event) => {
    input.mouse.x = event.clientX;
    input.mouse.y = event.clientY;
    input.mouse.inside = true;
  };
  const pointerLeave = () => {
    input.mouse.inside = false;
  };
  const pointerDown = (event) => {
    if (event.button !== 0) return;
    callbacks.canvasClick?.({ x: event.clientX, y: event.clientY });
  };

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('wheel', wheel, { passive: false });
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('pointerdown', pointerDown);

  input.readFlightInput = () => ({
    forward: keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0,
    reverse: keys.has('KeyS') || keys.has('ArrowDown') ? 0.65 : 0,
    turn: (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0),
    brake: keys.has('Space'),
  });

  input.destroy = () => {
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    canvas.removeEventListener('wheel', wheel);
    canvas.removeEventListener('pointermove', pointerMove);
    canvas.removeEventListener('pointerleave', pointerLeave);
    canvas.removeEventListener('pointerdown', pointerDown);
  };

  return input;
}
