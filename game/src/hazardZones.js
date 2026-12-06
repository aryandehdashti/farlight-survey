import { damageShip } from './fuelAndTime.js';
import { appendLogEntry } from './discoveryLog.js';
import { hashIndexToUnit } from './spaceMath.js';

export function drawHazardZones(ctx, hazards, camera, time, worldToScreen) {
  for (const hazard of hazards) {
    const screen = worldToScreen(hazard);
    const radius = hazard.radius * camera.zoom;
    const pulse = 0.5 + 0.5 * Math.sin((time + hazard.phase) * (Math.PI * 2) / hazard.period);
    ctx.save();
    const gradient = ctx.createRadialGradient(screen.x, screen.y, radius * 0.12, screen.x, screen.y, radius);
    gradient.addColorStop(0, `${hazard.color}38`);
    gradient.addColorStop(0.65, `${hazard.color}1e`);
    gradient.addColorStop(1, `${hazard.color}00`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hazard.kind === 'flare' ? `rgba(255, 111, 74, ${0.32 + pulse * 0.38})` : `rgba(216, 200, 255, ${0.24 + pulse * 0.28})`;
    ctx.lineWidth = Math.max(1, 2.5 * camera.zoom);
    ctx.setLineDash(hazard.kind === 'flare' ? [18, 12] : [5, 9]);
    ctx.lineDashOffset = time * (hazard.kind === 'flare' ? 28 : 9);
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, radius * (0.9 + pulse * 0.06), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (hazard.kind === 'belt') {
      ctx.fillStyle = 'rgba(232, 216, 238, 0.52)';
      for (let i = 0; i < 42; i += 1) {
        const a = hashIndexToUnit(hazard.id, i) * Math.PI * 2 + time * 0.025;
        const d = Math.sqrt(hashIndexToUnit(hazard.id, i + 60)) * radius * 0.82;
        const size = 1.4 + hashIndexToUnit(hazard.id, i + 120) * 3.2;
        ctx.beginPath();
        ctx.moveTo(screen.x + Math.cos(a) * d + size, screen.y + Math.sin(a) * d);
        ctx.lineTo(screen.x + Math.cos(a) * d - size * 0.6, screen.y + Math.sin(a) * d - size * 0.7);
        ctx.lineTo(screen.x + Math.cos(a) * d - size * 0.5, screen.y + Math.sin(a) * d + size * 0.7);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = `rgba(255, 214, 112, ${0.18 + pulse * 0.28})`;
      for (let i = 0; i < 7; i += 1) {
        const a = hashIndexToUnit(hazard.id, i) * Math.PI * 2 + time * 0.12;
        ctx.beginPath();
        ctx.moveTo(screen.x + Math.cos(a) * radius * 0.18, screen.y + Math.sin(a) * radius * 0.18);
        ctx.lineTo(screen.x + Math.cos(a + 0.25) * radius * 0.84, screen.y + Math.sin(a + 0.25) * radius * 0.84);
        ctx.stroke();
      }
    }

    if (camera.zoom < 0.36) {
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = hazard.kind === 'flare' ? '#ffb08a' : '#ded1ff';
      ctx.fillText(hazard.label, screen.x, screen.y + radius + 16);
    }
    ctx.restore();
  }
}

export function hazardAtPoint(hazards, point) {
  for (const hazard of hazards) {
    const distance = Math.hypot(point.x - hazard.x, point.y - hazard.y);
    if (distance < hazard.radius) return hazard;
  }
  return null;
}

export function applyHazardEffects(hazards, ship, mission, dt, log, time) {
  const hazard = hazardAtPoint(hazards, ship);
  if (!hazard) return null;
  const base = hazard.kind === 'flare' ? 3.4 : 1.8;
  damageShip(mission, base * dt);
  mission.fuel = Math.max(0, mission.fuel - (hazard.kind === 'flare' ? 0.42 : 0.1) * dt);
  hazard.lastWarningAt = hazard.lastWarningAt ?? -99;
  if (time - hazard.lastWarningAt > 7) {
    appendLogEntry(log, mission.day, 'hazard', `${hazard.label}: hull under stress inside the hazard zone.`);
    hazard.lastWarningAt = time;
  }
  return hazard;
}
