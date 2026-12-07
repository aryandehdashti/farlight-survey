import { typeDefinition, zoneDefinition } from './planetTypes.js';
import { hashIndexToUnit } from './spaceMath.js';

function planetGradient(ctx, radius, type) {
  const gradient = ctx.createRadialGradient(-radius * 0.35, -radius * 0.4, radius * 0.1, 0, 0, radius);
  gradient.addColorStop(0, type.light);
  gradient.addColorStop(0.38, type.base);
  gradient.addColorStop(1, type.dark);
  return gradient;
}

function seededUnit(body, index) {
  return hashIndexToUnit(`${body.id}:${body.mapSeed}`, index);
}

function clipPlanetDisc(ctx, radius) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
}

function hexAlpha(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function shadeSphereTerminator(ctx, radius) {
  const intensity = Math.min(1, Math.max(0.3, (radius - 16) / 42));
  const lx = -radius * 2.3;
  const ly = -radius * 2.5;
  const shadow = ctx.createRadialGradient(lx, ly, radius * 0.15, lx, ly, radius * 5.6);
  shadow.addColorStop(0, 'rgba(2, 4, 10, 0)');
  shadow.addColorStop(0.42, 'rgba(2, 4, 10, 0)');
  shadow.addColorStop(0.56, `rgba(2, 4, 10, ${0.1 * intensity})`);
  shadow.addColorStop(0.68, `rgba(2, 4, 10, ${0.26 * intensity})`);
  shadow.addColorStop(0.8, `rgba(1, 3, 8, ${0.55 * intensity})`);
  shadow.addColorStop(0.92, `rgba(1, 2, 6, ${0.88 * intensity})`);
  shadow.addColorStop(1, `rgba(0, 1, 4, ${0.95 * intensity})`);
  ctx.fillStyle = shadow;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  const highlight = ctx.createRadialGradient(-radius * 0.4, -radius * 0.44, 0, -radius * 0.4, -radius * 0.44, radius * 0.72);
  highlight.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  highlight.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
  highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = highlight;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
}

function atmosphereRimLight(ctx, radius, type) {
  const rim = ctx.createRadialGradient(0, 0, radius * 0.62, 0, 0, radius);
  rim.addColorStop(0, hexAlpha(type.light, 0));
  rim.addColorStop(0.82, hexAlpha(type.light, 0.08));
  rim.addColorStop(0.95, hexAlpha(type.light, 0.3));
  rim.addColorStop(1, hexAlpha(type.light, 0.5));
  ctx.fillStyle = rim;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
}

function drawCloudWisps(ctx, body, radius, count) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = (seededUnit(body, i + 130) - 0.5) * radius * 1.3;
    const y = (seededUnit(body, i + 150) - 0.5) * radius * 1.3;
    const w = radius * (0.3 + seededUnit(body, i + 170) * 0.38);
    const h = radius * (0.05 + seededUnit(body, i + 190) * 0.06);
    const rot = (seededUnit(body, i + 210) - 0.5) * 0.7;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.13 + seededUnit(body, i + 230) * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y - h * 0.6, w * 0.55, h * 0.8, rot + 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCrateredBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  for (let i = 0; i < 9; i += 1) {
    const a = seededUnit(body, i) * Math.PI * 2;
    const d = seededUnit(body, i + 20) * radius * 0.72;
    const r = radius * (0.08 + seededUnit(body, i + 40) * 0.15);
    ctx.fillStyle = `rgba(28, 24, 22, ${0.24 + seededUnit(body, i + 60) * 0.2})`;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(238, 220, 180, 0.2)';
    ctx.lineWidth = Math.max(1, radius * 0.025);
    ctx.stroke();
  }
}

function drawIceBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.strokeStyle = 'rgba(236, 255, 255, 0.58)';
  ctx.lineWidth = Math.max(1, radius * 0.025);
  for (let i = 0; i < 7; i += 1) {
    const x = (seededUnit(body, i) - 0.5) * radius * 1.4;
    const y = (seededUnit(body, i + 9) - 0.5) * radius * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (seededUnit(body, i + 18) - 0.5) * radius, y + radius * (0.25 + seededUnit(body, i + 27) * 0.5));
    ctx.lineTo(x + (seededUnit(body, i + 36) - 0.5) * radius * 1.2, y + radius * (0.5 + seededUnit(body, i + 45) * 0.4));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(49, 95, 120, 0.24)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse((seededUnit(body, i + 70) - 0.5) * radius, (seededUnit(body, i + 80) - 0.5) * radius, radius * 0.34, radius * 0.12, seededUnit(body, i + 90) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGasBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  for (let i = -7; i <= 7; i += 1) {
    const yBase = (i / 8) * radius;
    const height = radius * (0.09 + seededUnit(body, i + 20) * 0.09);
    const wobble = (seededUnit(body, i + 55) - 0.5) * radius * 0.14;
    ctx.fillStyle = i % 2 === 0 ? hexAlpha(type.light, 0.3) : hexAlpha(type.dark, 0.34);
    ctx.beginPath();
    ctx.moveTo(-radius, yBase - height / 2);
    ctx.bezierCurveTo(-radius * 0.4, yBase - height / 2 + wobble, radius * 0.4, yBase - height / 2 - wobble, radius, yBase - height / 2 + wobble * 0.4);
    ctx.lineTo(radius, yBase + height / 2 + wobble * 0.4);
    ctx.bezierCurveTo(radius * 0.4, yBase + height / 2 - wobble, -radius * 0.4, yBase + height / 2 + wobble, -radius, yBase + height / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = hexAlpha(type.light, 0.4);
  ctx.beginPath();
  ctx.ellipse(radius * 0.22, radius * 0.12, radius * 0.26, radius * 0.11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hexAlpha(type.dark, 0.3);
  ctx.beginPath();
  ctx.ellipse(radius * 0.24, radius * 0.13, radius * 0.17, radius * 0.07, -0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawLavaBody(ctx, body, radius, time) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const x = (seededUnit(body, i) - 0.5) * radius * 1.3;
    const y = (seededUnit(body, i + 10) - 0.5) * radius * 1.3;
    ctx.strokeStyle = `rgba(255, ${90 + Math.floor(80 * seededUnit(body, i + 30))}, 45, ${0.55 + 0.25 * Math.sin(time * 2 + i)})`;
    ctx.lineWidth = Math.max(1.4, radius * (0.035 + seededUnit(body, i + 50) * 0.04));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (seededUnit(body, i + 60) - 0.5) * radius, y + radius * 0.32);
    ctx.lineTo(x + (seededUnit(body, i + 70) - 0.5) * radius * 1.4, y + radius * 0.68);
    ctx.stroke();
  }
}

function drawOceanBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.fillStyle = 'rgba(71, 190, 139, 0.7)';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse((seededUnit(body, i) - 0.5) * radius * 1.1, (seededUnit(body, i + 8) - 0.5) * radius * 1.1, radius * (0.18 + seededUnit(body, i + 16) * 0.2), radius * (0.08 + seededUnit(body, i + 24) * 0.13), seededUnit(body, i + 32) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(194, 249, 255, 0.38)';
  ctx.lineWidth = Math.max(1, radius * 0.025);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * (0.55 + i * 0.16), Math.PI * (0.15 + seededUnit(body, i + 44)), Math.PI * (0.75 + seededUnit(body, i + 48)));
    ctx.stroke();
  }
}

function drawForestBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  for (let i = 0; i < 26; i += 1) {
    const a = seededUnit(body, i) * Math.PI * 2;
    const d = Math.sqrt(seededUnit(body, i + 40)) * radius * 0.82;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(244, 255, 157, 0.42)' : 'rgba(7, 61, 34, 0.48)';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, radius * (0.025 + seededUnit(body, i + 80) * 0.04), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesertBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.strokeStyle = 'rgba(255, 239, 173, 0.36)';
  ctx.lineWidth = Math.max(1, radius * 0.028);
  for (let i = 0; i < 8; i += 1) {
    const y = (i / 7 - 0.5) * radius * 1.4;
    ctx.beginPath();
    ctx.moveTo(-radius, y);
    ctx.bezierCurveTo(-radius * 0.4, y - radius * 0.15, radius * 0.35, y + radius * 0.16, radius, y - radius * 0.05);
    ctx.stroke();
  }
}

function drawShatteredBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.strokeStyle = 'rgba(20, 14, 26, 0.72)';
  ctx.lineWidth = Math.max(1.4, radius * 0.05);
  for (let i = 0; i < 6; i += 1) {
    const a = seededUnit(body, i) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 154, 213, 0.5)';
  ctx.beginPath();
  ctx.arc(radius * 0.18, -radius * 0.08, radius * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function drawStationBody(ctx, body, radius, time) {
  const type = typeDefinition(body.type);
  ctx.fillStyle = 'rgba(12, 31, 48, 0.96)';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.strokeStyle = type.accent;
  ctx.lineWidth = Math.max(1.5, radius * 0.07);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(time * 0.18);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = i % 2 ? '#d3e7ff' : '#6f8da8';
    ctx.fillRect(radius * 0.18, -radius * 0.08, radius * 0.68, radius * 0.16);
  }
  ctx.fillStyle = type.light;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawDerelictBody(ctx, body, radius) {
  ctx.fillStyle = 'rgba(23, 19, 25, 0.97)';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.rotate(-0.42);
  ctx.fillStyle = '#766b62';
  ctx.beginPath();
  ctx.moveTo(-radius * 0.8, -radius * 0.22);
  ctx.lineTo(radius * 0.42, -radius * 0.34);
  ctx.lineTo(radius * 0.82, 0);
  ctx.lineTo(radius * 0.35, radius * 0.28);
  ctx.lineTo(-radius * 0.75, radius * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d2b68a';
  ctx.fillRect(-radius * 0.35, -radius * 0.12, radius * 0.45, radius * 0.12);
  ctx.fillStyle = '#ff725e';
  ctx.fillRect(radius * 0.28, -radius * 0.08, radius * 0.16, radius * 0.16);
}

function drawCometBody(ctx, body, radius) {
  const type = typeDefinition(body.type);
  const outward = Math.atan2(body.y, body.x);
  ctx.save();
  ctx.rotate(outward);
  const tail = ctx.createLinearGradient(0, 0, radius * 3.3, 0);
  tail.addColorStop(0, 'rgba(159, 255, 230, 0.38)');
  tail.addColorStop(1, 'rgba(159, 255, 230, 0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.42);
  ctx.lineTo(radius * 3.3, 0);
  ctx.lineTo(0, radius * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = planetGradient(ctx, radius, type);
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.beginPath();
  ctx.arc(-radius * 0.18, -radius * 0.12, radius * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

function drawAnomalyBody(ctx, body, radius, time) {
  const pulse = 0.75 + 0.25 * Math.sin(time * 2.4);
  ctx.fillStyle = 'rgba(21, 13, 56, 0.95)';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.strokeStyle = `rgba(217, 201, 255, ${0.55 + pulse * 0.3})`;
  ctx.lineWidth = Math.max(1.5, radius * 0.055);
  for (let i = 0; i < 6; i += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.12);
    ctx.lineTo(radius * 0.16, -radius * 0.62 * pulse);
    ctx.lineTo(0, -radius * 0.88);
    ctx.lineTo(-radius * 0.16, -radius * 0.62 * pulse);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffdf6e';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.12 * pulse, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlanetBody(ctx, body, screen, pixelRadius, time, detailLevel) {
  const type = typeDefinition(body.type);
  const radius = Math.max(5, pixelRadius);
  ctx.save();
  ctx.translate(screen.x, screen.y);
  ctx.shadowColor = type.accent;
  ctx.shadowBlur = body.rare ? 24 : 14;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = type.dark;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  clipPlanetDisc(ctx, radius);
  let spherical = true;
  if (body.type === 'cratered') drawCrateredBody(ctx, body, radius);
  else if (body.type === 'ice') drawIceBody(ctx, body, radius);
  else if (body.type === 'gas') drawGasBody(ctx, body, radius);
  else if (body.type === 'lava') drawLavaBody(ctx, body, radius, time);
  else if (body.type === 'ocean') drawOceanBody(ctx, body, radius);
  else if (body.type === 'forest') drawForestBody(ctx, body, radius);
  else if (body.type === 'desert') drawDesertBody(ctx, body, radius);
  else if (body.type === 'shattered') drawShatteredBody(ctx, body, radius);
  else if (body.type === 'station') { drawStationBody(ctx, body, radius, time); spherical = false; }
  else if (body.type === 'derelict') { drawDerelictBody(ctx, body, radius); spherical = false; }
  else if (body.type === 'comet') drawCometBody(ctx, body, radius);
  else { drawAnomalyBody(ctx, body, radius, time); spherical = false; }
  if (spherical) {
    if (body.type === 'ocean' || body.type === 'forest') drawCloudWisps(ctx, body, radius, 7);
    if (body.type === 'desert' || body.type === 'ice') drawCloudWisps(ctx, body, radius, 4);
    shadeSphereTerminator(ctx, radius);
    atmosphereRimLight(ctx, radius, type);
  }
  ctx.restore();

  if (body.type === 'gas') {
    ctx.save();
    ctx.rotate(-0.32);
    ctx.strokeStyle = 'rgba(255, 226, 158, 0.66)';
    ctx.lineWidth = Math.max(1, radius * 0.06);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.65, radius * 0.45, 0, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 246, 205, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.85, radius * 0.52, 0, Math.PI * 0.04, Math.PI * 0.96);
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = body.fullyScanned ? 'rgba(108, 255, 169, 0.9)' : 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = Math.max(1, radius * 0.035);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  if (detailLevel !== 'quiet') {
    drawPlanetLabel(ctx, body, screen, radius);
  }
}

function drawPlanetLabel(ctx, body, screen, radius) {
  const zone = zoneDefinition(body.zone);
  ctx.save();
  ctx.font = body.rare ? '700 13px "Segoe UI", system-ui, sans-serif' : '600 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const labelY = screen.y + radius + 7;
  const width = ctx.measureText(body.name).width + 14;
  ctx.fillStyle = 'rgba(2, 8, 20, 0.62)';
  ctx.beginPath();
  ctx.roundRect(screen.x - width / 2, labelY - 3, width, 20, 8);
  ctx.fill();
  ctx.fillStyle = body.rare ? '#ffe48a' : zone.color;
  ctx.fillText(body.name, screen.x, labelY);
  if (body.rare) {
    ctx.fillStyle = '#ffe48a';
    ctx.beginPath();
    ctx.moveTo(screen.x, screen.y - radius - 13);
    ctx.lineTo(screen.x + 5, screen.y - radius - 6);
    ctx.lineTo(screen.x, screen.y - radius + 1);
    ctx.lineTo(screen.x - 5, screen.y - radius - 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawScanOrbitRing(ctx, body, screen, camera, time) {
  const radius = Math.max(9, body.scanRadius * camera.zoom);
  ctx.save();
  ctx.strokeStyle = body.fullyScanned ? 'rgba(108, 255, 169, 0.23)' : 'rgba(96, 245, 255, 0.18)';
  ctx.lineWidth = Math.max(1, 1.6 * camera.zoom + 0.4);
  ctx.setLineDash([9, 8]);
  ctx.lineDashOffset = -time * 8;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawClusterBodies(ctx, cluster, camera, time, worldToScreen) {
  const detailLevel = camera.zoom < 0.23 ? 'map' : 'local';
  for (const body of cluster.bodies) {
    const screen = worldToScreen(body);
    drawScanOrbitRing(ctx, body, screen, camera, time);
  }
  for (const body of cluster.bodies) {
    const screen = worldToScreen(body);
    const pixelRadius = Math.max(body.radius * camera.zoom, camera.zoom < 0.25 ? 23 : 5);
    drawPlanetBody(ctx, body, screen, pixelRadius, time, detailLevel);
  }
}
