export function createRouteTrail(maxPoints = 900) {
  return {
    points: [],
    maxPoints,
    accumulated: 0,
  };
}

export function recordRoutePoint(trail, x, y, travelled) {
  trail.accumulated += Math.max(0, travelled);
  if (trail.accumulated < 38) return;
  trail.accumulated = 0;
  const last = trail.points[trail.points.length - 1];
  if (last && Math.hypot(last.x - x, last.y - y) < 20) return;
  trail.points.push({ x, y });
  if (trail.points.length > trail.maxPoints) trail.points.shift();
}

export function drawRouteTrail(ctx, camera, trail, worldToScreen) {
  if (trail.points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(71, 230, 255, 0.65)';
  ctx.shadowBlur = 9;
  ctx.strokeStyle = 'rgba(71, 230, 255, 0.42)';
  ctx.lineWidth = Math.max(1.4, 3.2 * camera.zoom);
  ctx.beginPath();
  trail.points.forEach((point, index) => {
    const screen = worldToScreen(point);
    if (index === 0) ctx.moveTo(screen.x, screen.y);
    else ctx.lineTo(screen.x, screen.y);
  });
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(240, 252, 255, 0.32)';
  ctx.lineWidth = Math.max(0.7, 1.2 * camera.zoom);
  ctx.stroke();
  ctx.restore();
}
