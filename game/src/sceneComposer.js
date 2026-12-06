import { contractDeadlineMarkers } from './contracts.js';
import { estimateRouteDemand } from './fuelAndTime.js';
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
      const labelY = center.y - radius - 7;
      if (labelY > 88 && labelY < camera.height - 108) {
        ctx.fillStyle = zone.color.replace('0.1', '0.45');
        ctx.fillText(zone.label, center.x, labelY);
      }
    }
  }
  ctx.restore();
}

function drawCourseProjection(ctx, ship, cluster, mission, camera, worldPointToScreen) {
  const course = predictedCoursePoint(ship, cluster);
  if (!course) return;
  const shipScreen = worldPointToScreen(ship);
  const targetScreen = worldPointToScreen(course.target);
  const demand = estimateRouteDemand(ship, course.target);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 217, 121, 0.68)';
  ctx.lineWidth = Math.max(1, 1.6 * camera.zoom + 0.3);
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(shipScreen.x, shipScreen.y);
  ctx.lineTo(targetScreen.x, targetScreen.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255, 217, 121, 0.9)';
  ctx.beginPath();
  ctx.arc(targetScreen.x, targetScreen.y, 4, 0, Math.PI * 2);
  ctx.fill();

  const centerX = (shipScreen.x + targetScreen.x) / 2;
  const centerY = (shipScreen.y + targetScreen.y) / 2;
  const autoText = `AUTO → ${course.target.name}`;
  const fuelText = demand ? `LEG ${demand.fuelUnits.toFixed(1)} FUEL · ETA +${demand.missionDays.toFixed(1)}D` : '';
  const shortOfFuel = demand && mission && mission.fuel < demand.fuelUnits;
  ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
  const labelWidth = Math.max(ctx.measureText(autoText).width, ctx.measureText(fuelText).width) + 24;
  ctx.fillStyle = 'rgba(2, 8, 20, 0.78)';
  ctx.beginPath();
  ctx.roundRect(centerX - labelWidth / 2, centerY - 27, labelWidth, 45, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 121, 0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 217, 121, 0.96)';
  ctx.fillText(autoText, centerX, centerY - 8);
  ctx.fillStyle = shortOfFuel ? '#ff745f' : '#66f2ff';
  ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(shortOfFuel ? `INSUFFICIENT FUEL · ETA +${demand.missionDays.toFixed(1)}D` : fuelText, centerX, centerY + 11);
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
  ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = body.station ? '#ffd979' : '#66f2ff';
  ctx.fillText(body.station ? 'R DOCK' : 'E SCAN', screen.x, screen.y - radius - 10);
  ctx.restore();
}

function drawContractDeadlineBeacons(ctx, board, cluster, mission, camera, worldPointToScreen) {
  if (!board || !mission || camera.zoom >= 0.25) return;
  const markers = contractDeadlineMarkers(board, cluster);
  ctx.save();
  for (const marker of markers) {
    const screen = worldPointToScreen(marker.body);
    const orbit = Math.max(28, marker.body.scanRadius * camera.zoom);
    const horizontalSign = screen.x > camera.width - 180 ? -1 : 1;
    const upwardY = screen.y - orbit * 0.68 - 9;
    const verticalSign = upwardY < 92 ? 1 : -1;
    const x = screen.x + horizontalSign * (orbit * 0.68 + 13);
    const y = screen.y + verticalSign * (orbit * 0.68 + 9);
    if (x < 28 || x > camera.width - 28 || y < 30 || y > camera.height - 30) continue;
    const remaining = Math.max(0, marker.contract.deadline - mission.day);
    const urgency = Math.max(0, Math.min(1, remaining / 10));
    ctx.fillStyle = 'rgba(2, 8, 20, 0.78)';
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 121, 0.3)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(x, y, 13.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = urgency < 0.25 ? '#ff745f' : '#ffd979';
    ctx.beginPath();
    ctx.arc(x, y, 13.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * urgency);
    ctx.stroke();
    ctx.fillStyle = urgency < 0.25 ? '#ff9b88' : '#ffe48a';
    ctx.font = '900 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`D${marker.contract.deadline}`, x, y + 0.5);
    ctx.textBaseline = 'alphabetic';
    ctx.font = '900 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255, 228, 138, 0.9)';
    ctx.fillText(`${marker.contract.progress}/${marker.contract.target.count}`, x, y + 26);
  }
  ctx.restore();
}

function drawShipHazardStress(ctx, ship, hazard, camera, time, worldPointToScreen) {
  if (!hazard) return;
  const screen = worldPointToScreen(ship);
  const pulse = 0.5 + 0.5 * Math.sin(time * 8);
  const radius = 27 + pulse * 6 + camera.zoom * 8;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 116, 95, ${0.38 + pulse * 0.32})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -time * 20;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(255, 116, 95, ${0.55 + pulse * 0.25})`;
  for (let i = 0; i < 6; i += 1) {
    const angle = time * 1.7 + i * Math.PI / 3;
    const x = screen.x + Math.cos(angle) * radius;
    const y = screen.y + Math.sin(angle) * radius;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * 5, y + Math.sin(angle) * 5);
    ctx.lineTo(x + Math.cos(angle + 2.2) * 4, y + Math.sin(angle + 2.2) * 4);
    ctx.lineTo(x + Math.cos(angle - 2.2) * 4, y + Math.sin(angle - 2.2) * 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const hazardLabel = 'HULL EROSION';
  const labelWidth = ctx.measureText(hazardLabel).width + 16;
  const side = screen.x > camera.width * 0.58 ? -1 : 1;
  const labelX = screen.x + side * (radius + labelWidth / 2 + 9);
  const labelY = screen.y - radius * 0.28;
  ctx.fillStyle = 'rgba(2, 8, 20, 0.74)';
  ctx.beginPath();
  ctx.roundRect(labelX - labelWidth / 2, labelY - 12, labelWidth, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#ff9b88';
  ctx.fillText(hazardLabel, labelX, labelY + 4);
  ctx.restore();
}

export function drawExplorationScene(ctx, scene) {
  const { camera, cluster, backdrop, ship, trail, plume, scan, board, mission, hazard, time } = scene;
  const worldPointToScreen = (point) => worldToScreen(camera, point);
  drawNebulaBackdrop(ctx, camera, backdrop, time, worldPointToScreen);
  drawZoneRings(ctx, camera, worldPointToScreen);
  drawHazardZones(ctx, cluster.hazards, camera, time, worldPointToScreen);
  drawCentralStar(ctx, cluster, camera, time, worldPointToScreen);
  drawClusterBodies(ctx, cluster, camera, time, worldPointToScreen);
  drawRouteTrail(ctx, camera, trail, worldPointToScreen);
  drawCourseProjection(ctx, ship, cluster, mission, camera, worldPointToScreen);
  drawContractDeadlineBeacons(ctx, board, cluster, mission, camera, worldPointToScreen);
  drawScanSweep(ctx, scan, ship, cluster, time, worldPointToScreen);
  drawExhaustPlume(ctx, camera, plume, worldPointToScreen);
  drawSurveySkiff(ctx, ship, camera, time, worldPointToScreen);
  drawShipHazardStress(ctx, ship, hazard, camera, time, worldPointToScreen);
  drawInteractionCue(ctx, cluster, ship, camera, time, worldPointToScreen);
}
