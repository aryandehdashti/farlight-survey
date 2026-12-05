import { SeededRandom } from './seededRandom.js';

export function createNebulaBackdrop(seedText) {
  const rng = new SeededRandom(`backdrop:${seedText}`);
  const stars = [];
  for (let i = 0; i < 520; i += 1) {
    stars.push({
      x: rng.range(-4600, 4600),
      y: rng.range(-4600, 4600),
      size: rng.range(0.8, 2.4),
      brightness: rng.range(0.25, 0.95),
      tint: rng.pick(['#ffffff', '#bcecff', '#ffe9b8', '#dec9ff']),
    });
  }
  const nebulae = [
    { x: -2900, y: 1200, radius: 1450, color: 'rgba(255, 74, 139, 0.12)' },
    { x: 3100, y: -1300, radius: 1650, color: 'rgba(255, 133, 65, 0.13)' },
    { x: 120, y: -3350, radius: 1350, color: 'rgba(117, 91, 255, 0.14)' },
    { x: -900, y: 900, radius: 1200, color: 'rgba(45, 181, 255, 0.10)' },
    { x: 1650, y: 2100, radius: 1500, color: 'rgba(75, 255, 191, 0.07)' },
  ];
  return { stars, nebulae };
}

export function drawNebulaBackdrop(ctx, camera, backdrop, time, worldToScreen) {
  ctx.fillStyle = '#020713';
  ctx.fillRect(0, 0, camera.width, camera.height);

  for (const nebula of backdrop.nebulae) {
    const screen = worldToScreen(nebula);
    const radius = Math.max(80, nebula.radius * camera.zoom);
    const gradient = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, radius);
    gradient.addColorStop(0, nebula.color);
    gradient.addColorStop(0.62, nebula.color.replace(/0\.\d+\)/, '0.035)'));
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, camera.width, camera.height);
  }

  ctx.save();
  for (const star of backdrop.stars) {
    const screen = worldToScreen(star);
    if (screen.x < -12 || screen.x > camera.width + 12 || screen.y < -12 || screen.y > camera.height + 12) continue;
    const twinkle = 0.72 + 0.28 * Math.sin(time * 1.7 + star.x * 0.01);
    ctx.globalAlpha = star.brightness * twinkle;
    ctx.fillStyle = star.tint;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, Math.max(0.45, star.size * Math.sqrt(camera.zoom)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCentralStar(ctx, cluster, camera, time, worldToScreen) {
  const screen = worldToScreen(cluster.centerStar);
  const radius = Math.max(22, cluster.centerStar.radius * camera.zoom);
  ctx.save();
  const glow = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, radius * 4.2);
  glow.addColorStop(0, 'rgba(255, 250, 202, 0.95)');
  glow.addColorStop(0.12, 'rgba(255, 205, 96, 0.58)');
  glow.addColorStop(0.42, 'rgba(255, 116, 69, 0.16)');
  glow.addColorStop(1, 'rgba(255, 116, 69, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius * 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5b9';
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius * (0.82 + 0.03 * Math.sin(time * 2)), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 151, 69, 0.38)';
  ctx.beginPath();
  ctx.arc(screen.x - radius * 0.16, screen.y + radius * 0.13, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
