import { clamp } from './spaceMath.js';

export function createExhaustPlume() {
  return {
    particles: [],
    emitCarry: 0,
  };
}

export function prefillExhaustPlume(plume, ship, count = 34) {
  plume.particles.length = 0;
  const backX = -Math.cos(ship.heading);
  const backY = -Math.sin(ship.heading);
  const sideX = -backY;
  const sideY = backX;
  for (let i = 0; i < count; i += 1) {
    const age = i * 0.035;
    const drift = 28 + i * 7.5;
    plume.particles.push({
      x: ship.x + backX * drift + sideX * Math.sin(i * 1.7) * 8,
      y: ship.y + backY * drift + sideY * Math.sin(i * 1.7) * 8,
      vx: ship.vx * 0.24 + backX * 36,
      vy: ship.vy * 0.24 + backY * 36,
      age,
      life: 1.45,
      size: 4 + (i % 5),
    });
  }
}

export function updateExhaustPlume(plume, ship, dt) {
  for (const particle of plume.particles) {
    particle.age += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 1 - 0.18 * dt;
    particle.vy *= 1 - 0.18 * dt;
  }
  plume.particles = plume.particles.filter((particle) => particle.age < particle.life);

  const thrust = clamp(ship.thrustVisual, 0, 1);
  if (thrust <= 0.03) return;
  plume.emitCarry += dt * (42 + thrust * 82);
  const backX = -Math.cos(ship.heading);
  const backY = -Math.sin(ship.heading);
  const sideX = -backY;
  const sideY = backX;
  while (plume.emitCarry >= 1) {
    plume.emitCarry -= 1;
    const jitter = (Math.random() - 0.5) * 10;
    plume.particles.push({
      x: ship.x + backX * 18 + sideX * jitter,
      y: ship.y + backY * 18 + sideY * jitter,
      vx: ship.vx * 0.34 + backX * (76 + Math.random() * 55),
      vy: ship.vy * 0.34 + backY * (76 + Math.random() * 55),
      age: 0,
      life: 0.85 + Math.random() * 0.65,
      size: 2.5 + Math.random() * 5,
    });
  }
  if (plume.particles.length > 260) plume.particles.splice(0, plume.particles.length - 260);
}

export function drawExhaustPlume(ctx, camera, plume, worldToScreen) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const particle of plume.particles) {
    const screen = worldToScreen(particle);
    const fade = 1 - particle.age / particle.life;
    const radius = Math.max(1.2, particle.size * camera.zoom * (0.8 + fade));
    const gradient = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, radius * 2.4);
    gradient.addColorStop(0, `rgba(255, 231, 154, ${0.52 * fade})`);
    gradient.addColorStop(0.38, `rgba(80, 222, 255, ${0.30 * fade})`);
    gradient.addColorStop(1, 'rgba(80, 222, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSurveySkiff(ctx, ship, camera, time, worldToScreen) {
  const screen = worldToScreen(ship);
  const size = clamp(13 + camera.zoom * 22, 14, 38);
  const thrust = clamp(ship.thrustVisual, 0, 1);
  ctx.save();
  ctx.translate(screen.x, screen.y);
  ctx.rotate(ship.heading);

  if (thrust > 0.03) {
    const flameLength = size * (0.65 + thrust * 1.25) * (0.88 + 0.12 * Math.sin(time * 38));
    const flame = ctx.createLinearGradient(-size * 0.55, 0, -size * 0.55 - flameLength, 0);
    flame.addColorStop(0, 'rgba(255, 246, 180, 0.95)');
    flame.addColorStop(0.35, 'rgba(255, 135, 62, 0.72)');
    flame.addColorStop(1, 'rgba(54, 210, 255, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-size * 0.48, -size * 0.16);
    ctx.lineTo(-size * 0.55 - flameLength, 0);
    ctx.lineTo(-size * 0.48, size * 0.16);
    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowColor = 'rgba(92, 232, 255, 0.72)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#d8edf4';
  ctx.beginPath();
  ctx.moveTo(size * 0.86, 0);
  ctx.lineTo(size * 0.22, -size * 0.18);
  ctx.lineTo(-size * 0.46, -size * 0.27);
  ctx.lineTo(-size * 0.72, -size * 0.1);
  ctx.lineTo(-size * 0.58, size * 0.18);
  ctx.lineTo(size * 0.08, size * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#26384c';
  ctx.beginPath();
  ctx.moveTo(size * 0.62, 0);
  ctx.lineTo(size * 0.08, -size * 0.11);
  ctx.lineTo(-size * 0.36, -size * 0.08);
  ctx.lineTo(-size * 0.2, size * 0.12);
  ctx.lineTo(size * 0.24, size * 0.1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#71f7ff';
  ctx.beginPath();
  ctx.ellipse(size * 0.16, -size * 0.23, size * 0.18, size * 0.12, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(size * 0.21, -size * 0.27, size * 0.06, size * 0.035, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffdf8a';
  ctx.lineWidth = Math.max(1, size * 0.045);
  ctx.beginPath();
  ctx.moveTo(-size * 0.18, -size * 0.2);
  ctx.lineTo(-size * 0.58, -size * 0.74);
  ctx.moveTo(-size * 0.12, size * 0.18);
  ctx.lineTo(-size * 0.44, size * 0.63);
  ctx.stroke();
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath();
  ctx.arc(-size * 0.58, -size * 0.74, size * 0.055, 0, Math.PI * 2);
  ctx.arc(-size * 0.44, size * 0.63, size * 0.055, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff9b54';
  ctx.beginPath();
  ctx.moveTo(-size * 0.58, -size * 0.16);
  ctx.lineTo(-size * 0.84, 0);
  ctx.lineTo(-size * 0.58, size * 0.16);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(113, 247, 255, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, size * 0.95, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
