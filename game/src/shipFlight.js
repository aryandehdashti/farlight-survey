import { advanceMissionClock, spendFuelForBurn } from './fuelAndTime.js';
import { angleTo, clamp, moveAngleToward, normalizeVector, vectorLength, wrapAngle } from './spaceMath.js';

const MAX_SPEED = 520;
const MANUAL_ACCELERATION = 210;
const TURN_RATE = 3.4;

export function createShipState(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    heading: -Math.PI / 2,
    radius: 17,
    thrustVisual: 0,
    autopilot: null,
    lastDistanceStep: 0,
  };
}

export function setCourseToBody(ship, body) {
  ship.autopilot = {
    bodyId: body.id,
    label: body.name,
    phase: 'cruise',
  };
}

export function clearCourse(ship) {
  ship.autopilot = null;
}

export function updateShipFlight(ship, input, mission, cluster, dt) {
  let turn = input.turn ?? 0;
  let forward = input.forward ?? 0;
  let braking = Boolean(input.brake);
  let reverse = input.reverse ?? 0;

  if (ship.autopilot) {
    const target = cluster.bodies.find((body) => body.id === ship.autopilot.bodyId);
    if (!target) {
      clearCourse(ship);
    } else {
      const dx = target.x - ship.x;
      const dy = target.y - ship.y;
      const distance = Math.hypot(dx, dy);
      const speed = vectorLength(ship.vx, ship.vy);
      const brakeDistance = Math.max(240, (speed * speed) / 260 + target.scanRadius * 0.55);
      if (distance < target.scanRadius * 0.72) {
        clearCourse(ship);
        forward = 0;
        braking = true;
      } else if (distance < brakeDistance || ship.autopilot.phase === 'brake') {
        ship.autopilot.phase = 'brake';
        if (speed > 18) {
          const reverseAngle = Math.atan2(-ship.vy, -ship.vx);
          ship.heading = moveAngleToward(ship.heading, reverseAngle, TURN_RATE * 1.35 * dt);
          const alignment = Math.cos(wrapAngle(reverseAngle - ship.heading));
          forward = alignment > 0.2 ? 1 : 0.2;
        } else {
          braking = true;
          forward = 0;
        }
      } else {
        const desired = Math.atan2(dy, dx);
        ship.heading = moveAngleToward(ship.heading, desired, TURN_RATE * 1.15 * dt);
        const alignment = Math.cos(wrapAngle(desired - ship.heading));
        forward = alignment > 0.25 ? 1 : 0.25;
        braking = false;
      }
      turn = 0;
      reverse = 0;
    }
  }

  if (!ship.autopilot) {
    ship.heading = wrapAngle(ship.heading + turn * TURN_RATE * dt);
  }

  const burn = clamp(forward, 0, 1);
  const fuelScale = spendFuelForBurn(mission, burn + Math.max(0, reverse) * 0.45, dt);
  const usableBurn = burn * fuelScale;
  const reverseBurn = Math.max(0, reverse) * fuelScale;
  const thrustDirectionX = Math.cos(ship.heading);
  const thrustDirectionY = Math.sin(ship.heading);

  ship.vx += thrustDirectionX * MANUAL_ACCELERATION * usableBurn * dt;
  ship.vy += thrustDirectionY * MANUAL_ACCELERATION * usableBurn * dt;
  ship.vx -= thrustDirectionX * MANUAL_ACCELERATION * 0.55 * reverseBurn * dt;
  ship.vy -= thrustDirectionY * MANUAL_ACCELERATION * 0.55 * reverseBurn * dt;

  if (braking) {
    const drag = Math.max(0, 1 - 0.82 * dt);
    ship.vx *= drag;
    ship.vy *= drag;
  }

  const speed = vectorLength(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    const scale = MAX_SPEED / speed;
    ship.vx *= scale;
    ship.vy *= scale;
  }

  const beforeX = ship.x;
  const beforeY = ship.y;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const travelled = Math.hypot(ship.x - beforeX, ship.y - beforeY);
  advanceMissionClock(mission, travelled, dt);
  ship.thrustVisual = ship.thrustVisual * 0.78 + usableBurn * 0.55;
  ship.lastDistanceStep = travelled;
}

export function shipSpeed(ship) {
  return vectorLength(ship.vx, ship.vy);
}

export function predictedCoursePoint(ship, cluster) {
  if (!ship.autopilot) return null;
  const target = cluster.bodies.find((body) => body.id === ship.autopilot.bodyId);
  if (!target) return null;
  const direction = normalizeVector(target.x - ship.x, target.y - ship.y);
  return {
    x: target.x - direction.x * target.scanRadius * 0.58,
    y: target.y - direction.y * target.scanRadius * 0.58,
    target,
    angle: angleTo(ship, target),
  };
}
