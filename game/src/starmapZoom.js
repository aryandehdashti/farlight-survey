import { clamp, lerp } from './spaceMath.js';

export function createCamera(width, height, x = 0, y = 0, zoom = 0.42) {
  return {
    x,
    y,
    zoom,
    targetZoom: zoom,
    width,
    height,
  };
}

export function resizeCamera(camera, width, height) {
  camera.width = width;
  camera.height = height;
}

export function setCameraPose(camera, x, y, zoom) {
  camera.x = x;
  camera.y = y;
  camera.zoom = zoom;
  camera.targetZoom = zoom;
}

export function updateCamera(camera, ship, dt) {
  const follow = 1 - Math.exp(-dt * 4.2);
  camera.x = lerp(camera.x, ship.x, follow);
  camera.y = lerp(camera.y, ship.y, follow);
  camera.zoom = lerp(camera.zoom, camera.targetZoom, 1 - Math.exp(-dt * 5.5));
}

export function zoomCamera(camera, wheelDelta) {
  const factor = wheelDelta > 0 ? 0.84 : 1.19;
  camera.targetZoom = clamp(camera.targetZoom * factor, 0.16, 1.38);
}

export function nudgeCameraZoom(camera, amount) {
  camera.targetZoom = clamp(camera.targetZoom + amount, 0.16, 1.38);
}

export function worldToScreen(camera, point) {
  return {
    x: (point.x - camera.x) * camera.zoom + camera.width / 2,
    y: (point.y - camera.y) * camera.zoom + camera.height / 2,
  };
}

export function screenToWorld(camera, point) {
  return {
    x: (point.x - camera.width / 2) / camera.zoom + camera.x,
    y: (point.y - camera.height / 2) / camera.zoom + camera.y,
  };
}

export function worldLengthToScreen(camera, length) {
  return length * camera.zoom;
}

export function describeZoomMode(camera) {
  if (camera.zoom < 0.24) return 'Cluster starmap';
  if (camera.zoom < 0.52) return 'Sector chart';
  return 'Local flight';
}
