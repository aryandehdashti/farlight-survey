export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function distanceXY(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function vectorLength(x, y) {
  return Math.hypot(x, y);
}

export function normalizeVector(x, y) {
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

export function angleTo(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

export function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function moveAngleToward(current, target, amount) {
  const delta = wrapAngle(target - current);
  if (Math.abs(delta) <= amount) return target;
  return current + Math.sign(delta) * amount;
}

export function formatMissionDay(day) {
  return `Day ${Math.max(1, Math.floor(day))}`;
}

export function hashTextToUnit(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

export function hashIndexToUnit(key, index) {
  return hashTextToUnit(`${key}:${index}`);
}
