import { typeDefinition } from './planetTypes.js';

export function createScanState() {
  return {
    active: false,
    targetId: null,
    progress: 0,
    duration: 2.5,
    completedByBody: {},
    message: 'No scan in progress',
  };
}

export function nearestScannableBody(cluster, ship) {
  let best = null;
  for (const body of cluster.bodies) {
    const distance = Math.hypot(body.x - ship.x, body.y - ship.y);
    if (distance <= body.scanRadius && (!best || distance < best.distance)) {
      best = { body, distance };
    }
  }
  return best;
}

export function beginScan(scan, cluster, ship) {
  if (scan.active) return { ok: false, reason: 'Scanner already sweeping.' };
  const nearest = nearestScannableBody(cluster, ship);
  if (!nearest) return { ok: false, reason: 'No planet or site inside scan orbit.' };
  const body = nearest.body;
  const done = scan.completedByBody[body.id] ?? 0;
  if (done >= body.scanCap) return { ok: false, reason: `${body.name} is already fully surveyed.` };
  scan.active = true;
  scan.targetId = body.id;
  scan.progress = 0;
  scan.duration = 2.25 * typeDefinition(body.type).scanDifficulty;
  scan.message = `Sweeping ${body.name}`;
  return { ok: true, body };
}

export function updateScanSweep(scan, dt, ship, cluster) {
  if (!scan.active) return null;
  const body = cluster.bodies.find((candidate) => candidate.id === scan.targetId);
  if (!body) {
    scan.active = false;
    return null;
  }
  const distance = Math.hypot(body.x - ship.x, body.y - ship.y);
  if (distance > body.scanRadius * 1.18) {
    scan.active = false;
    scan.targetId = null;
    scan.progress = 0;
    scan.message = 'Scan lost: left orbit range';
    return { interrupted: true, body };
  }
  scan.progress += dt / scan.duration;
  if (scan.progress < 1) return null;
  scan.active = false;
  scan.progress = 0;
  scan.targetId = null;
  scan.message = `${body.name} scan complete`;
  return { completed: true, body, scanIndex: scan.completedByBody[body.id] ?? 0 };
}

export function scanProgressRatio(scan) {
  return scan.active ? Math.min(1, scan.progress) : 0;
}

export function drawScanSweep(ctx, scan, ship, cluster, time, worldToScreen) {
  if (!scan.active) return;
  const body = cluster.bodies.find((candidate) => candidate.id === scan.targetId);
  if (!body) return;
  const center = worldToScreen(body);
  const shipScreen = worldToScreen(ship);
  const ratio = scanProgressRatio(scan);
  const radius = Math.max(36, body.scanRadius * 0.42 * (0.35 + ratio * 0.9));
  const sweepAngle = time * 3.6;

  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.strokeStyle = 'rgba(96, 245, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(96, 245, 255, 0.8)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 0, radius, sweepAngle, sweepAngle + Math.PI * 1.55);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(96, 245, 255, 0.10)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, radius, sweepAngle, sweepAngle + Math.PI * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 226, 128, 0.65)';
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(shipScreen.x, shipScreen.y);
  ctx.lineTo(center.x, center.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
