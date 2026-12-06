import { clamp } from './spaceMath.js';

export function estimateRouteDemand(ship, target) {
  if (!target) return null;
  const distance = Math.hypot(target.x - ship.x, target.y - ship.y);
  const cruiseSeconds = distance / 360;
  const maneuverFactor = 1.35;
  return {
    distance,
    fuelUnits: 0.35 + cruiseSeconds * ROUTE_DECISION_FUEL_BURN_RATE * maneuverFactor,
    missionDays: distance / 1250,
  };
}

const ROUTE_DECISION_FUEL_BURN_RATE = 0.42;

export function createMissionState() {
  return {
    fuel: 100,
    maxFuel: 100,
    credits: 165,
    day: 1,
    hull: 100,
    maxHull: 100,
    distanceTravelled: 0,
    discoveries: 0,
    scansCompleted: 0,
    rareDiscoveries: 0,
    contractsCompleted: 0,
    retirementDay: 30,
    lowFuelWarned: false,
  };
}

export function spendFuelForBurn(mission, thrustPower, dt) {
  const requested = Math.max(0, thrustPower) * dt * ROUTE_DECISION_FUEL_BURN_RATE;
  if (requested <= 0 || mission.fuel <= 0) return 0;
  const spent = Math.min(mission.fuel, requested);
  mission.fuel = clamp(mission.fuel - spent, 0, mission.maxFuel);
  return spent / requested;
}

export function advanceMissionClock(mission, distanceTravelled, dt) {
  mission.distanceTravelled += Math.max(0, distanceTravelled);
  mission.day += Math.max(0, distanceTravelled) / 1250 + dt * 0.00035;
}

export function addCredits(mission, amount) {
  mission.credits = Math.max(0, Math.round(mission.credits + amount));
}

export function refuelAtStation(mission, station) {
  const missing = mission.maxFuel - mission.fuel;
  if (missing <= 0.5) return { ok: false, reason: 'Fuel tanks already full.' };
  const price = station.fuelPrice ?? 2;
  const affordable = Math.floor(mission.credits / price);
  const units = Math.min(missing, affordable);
  if (units <= 0) return { ok: false, reason: 'Not enough credits for fuel.' };
  mission.fuel = clamp(mission.fuel + units, 0, mission.maxFuel);
  mission.credits -= Math.ceil(units * price);
  return { ok: true, units, cost: Math.ceil(units * price) };
}

export function repairAtStation(mission) {
  const missing = mission.maxHull - mission.hull;
  if (missing <= 0.5) return { ok: false, reason: 'Hull already sound.' };
  const units = Math.min(missing, Math.floor(mission.credits / 1.4));
  if (units <= 0) return { ok: false, reason: 'Not enough credits for repairs.' };
  mission.hull = clamp(mission.hull + units, 0, mission.maxHull);
  mission.credits -= Math.ceil(units * 1.4);
  return { ok: true, units, cost: Math.ceil(units * 1.4) };
}

export function skimFuelFromGasGiant(mission, dt, danger = 0) {
  const missing = mission.maxFuel - mission.fuel;
  if (missing <= 0) return { gained: 0, damage: 0 };
  const gained = Math.min(missing, dt * 2.4);
  mission.fuel = clamp(mission.fuel + gained, 0, mission.maxFuel);
  const damage = danger > 0 ? dt * danger * 0.9 : 0;
  mission.hull = clamp(mission.hull - damage, 0, mission.maxHull);
  return { gained, damage };
}

export function damageShip(mission, amount) {
  mission.hull = clamp(mission.hull - Math.max(0, amount), 0, mission.maxHull);
}

export function isFuelCritical(mission) {
  return mission.fuel <= 24;
}

export function calculateCareerScore(mission) {
  return Math.max(0, Math.round(
    mission.credits +
      mission.discoveries * 85 +
      mission.rareDiscoveries * 150 +
      mission.contractsCompleted * 120 +
      mission.hull * 2 -
      mission.day * 6,
  ));
}
