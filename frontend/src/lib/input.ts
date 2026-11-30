/** Mutable input state shared between DOM handlers and the render loop (no React re-renders). */
export const input = {
  keys: new Set<string>(),
  joy: { x: 0, y: 0 }, // mobile joystick, -1..1
  look: { dx: 0, dy: 0 }, // accumulated pointer deltas, consumed each frame
  jump: false,
  boost: false,
};

export function moveVector() {
  const k = input.keys;
  let f = 0, s = 0;
  if (k.has("KeyW") || k.has("ArrowUp")) f += 1;
  if (k.has("KeyS") || k.has("ArrowDown")) f -= 1;
  if (k.has("KeyD") || k.has("ArrowRight")) s += 1;
  if (k.has("KeyA") || k.has("ArrowLeft")) s -= 1;
  f += -input.joy.y;
  s += input.joy.x;
  const len = Math.hypot(f, s);
  if (len > 1) { f /= len; s /= len; }
  return { f, s };
}
