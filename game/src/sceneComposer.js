import { drawHazardZones } from './hazardZones.js';
import { drawCentralStar, drawNebulaBackdrop } from './nebulaBackdrop.js';
import { drawClusterBodies } from './planetRenderer.js';
import { drawRouteTrail } from './routeTrail.js';
import { drawScanSweep, nearestScannableBody } from './scanning.js';
import { drawExhaustPlume, drawSurveySkiff } from './shipRenderer.js';
import { predictedCoursePoint } from './shipFlight.js';
import { worldToScreen } from './starmapZoom.js';

function drawZoneRings(ctx, camera, worldPointToScreen) {
  const center = worldPointToScreen({ x: 0, y: 0 });
  const zones = [
    { radius: 1500, label: 'INNER BELT · safe / modest pay', color: 'rgba(121, 216, 255, 0.12)' },
    { radius: 2750, label: 'MIDDLING BAND · richer scans', color: 'rgba(157, 240, 194, 0.11)' },
    { radius: 3920, label: 'FAR RIM · danger / premium finds', color: 'rgba(255, 159, 110, 0.14)' },
  ];
  ctx.save();
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const zone of zones) {
    const radius = zone.radius * camera.zoom;
    ctx.strokeStyle = zone.color;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (camera.zoom < 0.28) {
      ctx.fillStyle = zone.color.replace('0.1', '0.45');
      ctx.fillText(zone.label, center.x, center.y - radius - 7);
    }
  }
  ctx.restore();
}

function drawCourseProjection(ctx, ship, cluster, camera, worldPointToScreen) {
  const course = predictedCoursePoint(ship, cluster);
  if (!course) return;
  const shipScreen = worldPointToScreen(ship);
  const targetScreen = worldPointToScreen(course.target);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 217, 121, 0.58)';
  ctx.lineWidth = Math.max(1, 1.6 * camera.zoom + 0.3);
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(shipScreen.x, shipScreen.y);
  ctx.lineTo(targetScreen.x, targetScreen.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255, 217, 121, 0.86)';
  ctx.beginPath();
  ctx.arc(targetScreen.x, targetScreen.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`AUTO → ${course.target.name}`, (shipScreen.x + targetScreen.x) / 2, (shipScreen.y + targetScreen.y) / 2 - 8);
  ctx.restore();
}

function drawInteractionCue(ctx, cluster, ship, camera, time, worldPointToScreen) {
  const nearest = nearestScannableBody(cluster, ship);
  if (!nearest) return;
  const body = nearest.body;
  const screen = worldPointToScreen(body);
  const radius = Math.max(24, body.scanRadius * camera.zoom * 0.42);
  const pulse = 0.5 + 0.5 * Math.sin(time * 4);
  ctx.save();
  ctx.strokeStyle = body.station ? `rgba(255, 217, 121, ${0.36 + pulse * 0.24})` : `rgba(102, 242, 255, ${0.34 + pulse * 0.26})`;
  ctx.lineWidth = 2;
  const bracket = 9 + pulse * 3;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(screen.x + sx * radius, screen.y + sy * (radius - bracket));
      ctx.lineTo(screen.x + sx * radius, screen.y + sy * radius);
      ctx.lineTo(screen.x + sx * (radius - bracket), screen.y + sy * radius);
      ctx.stroke();
    }
  }
  ctx.font = '900 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = body.station ? '#ffd979' : '#66f2ff';
  ctx.fillText(body.station ? 'R DOCK' : 'E SCAN', screen.x, screen.y - radius - 10);
  ctx.restore();
}

export function drawExplorationScene(ctx, scene) {
  const { camera, cluster, backdrop, ship, trail, plume, scan, time } = scene;
  const worldPointToScreen = (point) => worldToScreen(camera, point);
  drawNebulaBackdrop(ctx, camera, backdrop, time, worldPointToScreen);
  drawZoneRings(ctx, camera, worldPointToScreen);
  drawHazardZones(ctx, cluster.hazards, camera, time, worldPointToScreen);
  drawCentralStar(ctx, cluster, camera, time, worldPointToScreen);
  drawClusterBodies(ctx, cluster, camera, time, worldPointToScreen);
  drawRouteTrail(ctx, camera, trail, worldPointToScreen);
  drawCourseProjection(ctx, ship, cluster, camera, worldPointToScreen);
  drawScanSweep(ctx, scan, ship, cluster, time, worldPointToScreen);
  drawExhaustPlume(ctx, camera, plume, worldPointToScreen);
  drawSurveySkiff(ctx, ship, camera, time, worldPointToScreen);
  drawInteractionCue(ctx, cluster, ship, camera, time, worldPointToScreen);
}
